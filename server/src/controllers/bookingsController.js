import { query, withTransaction } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { notFound, conflict, badRequest } from '../lib/httpError.js'
import { uniqueCode } from '../lib/code.js'
import { requireFields, requirePhone, requireBookingPhone, requireDate, requireHours } from '../lib/validate.js'
import { isPastSlot, isCancellationAllowed } from '../lib/time.js'

export const createBooking = asyncHandler(async (req, res) => {
  requireFields(req.body, ['venueSlug', 'pitchId', 'date', 'hours', 'name', 'phone'])
  const date = requireDate(req.body.date)
  const hours = requireHours(req.body.hours)
  const phone = requirePhone(req.body.phone)
  const name = String(req.body.name).trim()
  if (name.length < 3) throw badRequest('invalid_name')
  if (hours.some((hour) => isPastSlot(date, hour))) throw badRequest('slot_in_past')

  const booking = await withTransaction(async (client) => {
    const { rows: pitches } = await client.query(
      `SELECT p.id, p.name, p.format, v.id AS venue_id, v.name AS venue_name, v.slug AS venue_slug
       FROM pitches p
       JOIN venues v ON v.id = p.venue_id
       WHERE p.id = $1 AND v.slug = $2`,
      [req.body.pitchId, req.body.venueSlug],
    )
    if (pitches.length === 0) throw notFound('pitch_not_found')
    const [pitch] = pitches

    const { rows: slots } = await client.query(
      `SELECT id, hour, price, booking_id
       FROM slots
       WHERE pitch_id = $1 AND slot_date = $2 AND hour = ANY($3::int[])
       ORDER BY hour
       FOR UPDATE`,
      [pitch.id, date, hours],
    )

    if (slots.length !== hours.length) throw notFound('slot_not_found')
    if (slots.some((slot) => slot.booking_id !== null)) throw conflict('slot_already_booked')

    const total = slots.reduce((sum, slot) => sum + slot.price, 0)
    const code = await uniqueCode(client)

    const { rows: created } = await client.query(
      `INSERT INTO bookings (code, customer_name, customer_phone, total, pitch_id, slot_date, hours, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmed')
       RETURNING id, code, customer_name, customer_phone, total, status, created_at`,
      [code, name, phone, total, pitch.id, date, hours],
    )
    const createdBooking = created[0]

    await client.query('UPDATE slots SET booking_id = $1 WHERE id = ANY($2::int[])', [
      createdBooking.id,
      slots.map((slot) => slot.id),
    ])

    return {
      code: createdBooking.code,
      status: createdBooking.status,
      total: createdBooking.total,
      createdAt: createdBooking.created_at,
      customerName: createdBooking.customer_name,
      customerPhone: createdBooking.customer_phone,
      venue: { slug: pitch.venue_slug, name: pitch.venue_name },
      pitch: { id: pitch.id, name: pitch.name, format: pitch.format },
      date,
      hours: slots.map((slot) => slot.hour),
      pricePerHour: slots[0].price,
    }
  })

  res.status(201).json({ booking })
})

export const getBooking = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT b.code, b.total, b.status, b.created_at,
            v.slug AS venue_slug, v.name AS venue_name,
            p.id AS pitch_id, p.name AS pitch_name, p.format,
            b.hours, b.slot_date::text AS slot_date
     FROM bookings b
     LEFT JOIN pitches p ON p.id = b.pitch_id
     LEFT JOIN venues v ON v.id = p.venue_id
     WHERE b.code = $1`,
    [req.params.code.toUpperCase()],
  )
  if (rows.length === 0) throw notFound('booking_not_found')
  const row = rows[0]
  res.json({
    booking: {
      code: row.code,
      status: row.status,
      total: row.total,
      createdAt: row.created_at,
      venue: { slug: row.venue_slug, name: row.venue_name },
      pitch: { id: row.pitch_id, name: row.pitch_name, format: row.format },
      date: row.slot_date,
      hours: row.hours,
    },
  })
})

export const cancelBooking = asyncHandler(async (req, res) => {
  const code = req.params.code.toUpperCase()
  const rawPhone = req.body?.phone
  if (typeof rawPhone !== 'string' || rawPhone.trim() === '') throw badRequest('cancel_phone_required')

  const updated = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `SELECT id, status, customer_phone, slot_date::text AS slot_date, hours
       FROM bookings
       WHERE code = $1
       FOR UPDATE`,
      [code],
    )
    if (rows.length === 0) throw notFound('booking_not_found')

    const booking = rows[0]
    requireBookingPhone(rawPhone, booking.customer_phone)
    if (!booking.slot_date || !Array.isArray(booking.hours) || booking.hours.length === 0) throw conflict('booking_not_cancellable')
    if (booking.status !== 'confirmed') throw conflict('booking_already_cancelled')
    if (!isCancellationAllowed(booking.slot_date, booking.hours[0])) throw conflict('cancellation_window_closed')

    const { rows: cancelled } = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1 AND status = 'confirmed'
       RETURNING id, code, status`,
      [booking.id],
    )
    if (cancelled.length === 0) throw conflict('booking_already_cancelled')
    await client.query('UPDATE slots SET booking_id = NULL WHERE booking_id = $1', [booking.id])
    return cancelled[0]
  })
  res.json({ booking: updated })
})

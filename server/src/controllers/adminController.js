import { query, withTransaction } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { badRequest, conflict, notFound } from '../lib/httpError.js'
import { requireDate, requireFields, requireHours } from '../lib/validate.js'
import { isPastSlot } from '../lib/time.js'
import { checkPassword, issueToken } from '../lib/adminAuth.js'
import { clearLoginFailures, registerLoginFailure } from '../lib/rateLimit.js'

const ADMIN_SELECT = `
  SELECT b.id, b.code, b.customer_name, b.customer_phone, b.total, b.status,
         b.slot_date::text AS slot_date, b.hours, b.created_at,
         p.id AS pitch_id, p.name AS pitch_name, p.format,
         v.slug AS venue_slug, v.name AS venue_name, v.address,
         (SELECT count(*) FROM slots s
           WHERE s.booking_id = b.id) AS linked_slots,
         (SELECT count(*) FROM slots s2
           WHERE s2.pitch_id = b.pitch_id AND s2.slot_date = b.slot_date
             AND s2.hour = ANY(b.hours) AND s2.booking_id = b.id) AS matching_slots
  FROM bookings b
  LEFT JOIN pitches p ON p.id = b.pitch_id
  LEFT JOIN venues v ON v.id = p.venue_id`

function shape(row) {
  const expected = Array.isArray(row.hours) ? row.hours.length : 0
  const matching = Number(row.matching_slots ?? 0)
  const linked = Number(row.linked_slots ?? 0)
  return {
    id: row.id,
    code: row.code,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
    date: row.slot_date,
    hours: row.hours,
    venue: { slug: row.venue_slug, name: row.venue_name, address: row.address },
    pitch: { id: row.pitch_id, name: row.pitch_name, format: row.format },
    slots: { expected, linked, matching, ok: row.status !== 'confirmed' || (matching === expected && linked === matching) },
  }
}

export const login = asyncHandler(async (req, res) => {
  if (!checkPassword(req.body?.password)) {
    registerLoginFailure(req.loginLimitKey)
    throw badRequest('invalid_password')
  }
  clearLoginFailures(req.loginLimitKey)
  const { token, expiresAt } = issueToken()
  res.json({ token, expiresAt })
})

export const listBookings = asyncHandler(async (req, res) => {
  const { rows } = await query(`${ADMIN_SELECT} ORDER BY b.created_at DESC, b.id DESC`)
  const bookings = rows.map(shape)
  res.json({
    count: bookings.length,
    confirmed: bookings.filter((booking) => booking.status === 'confirmed').length,
    cancelled: bookings.filter((booking) => booking.status === 'cancelled').length,
    bookings,
  })
})

export const cancelBooking = asyncHandler(async (req, res) => {
  const code = req.params.code.toUpperCase()
  const booking = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE bookings SET status = 'cancelled'
       WHERE code = $1 AND status = 'confirmed'
       RETURNING id, code, status`,
      [code],
    )
    if (rows.length === 0) {
      const { rows: existing } = await client.query('SELECT code, status FROM bookings WHERE code = $1', [code])
      if (existing.length === 0) throw notFound('booking_not_found')
      throw conflict('already_cancelled')
    }
    await client.query('UPDATE slots SET booking_id = NULL WHERE booking_id = $1', [rows[0].id])
    return rows[0]
  })
  res.json({ booking })
})

export const rescheduleBooking = asyncHandler(async (req, res) => {
  const code = req.params.code.toUpperCase()
  requireFields(req.body, ['date', 'hours'])
  const date = requireDate(req.body.date)
  const hours = requireHours(req.body.hours)
  if (hours.some((hour) => isPastSlot(date, hour))) throw badRequest('slot_in_past')

  const booking = await withTransaction(async (client) => {
    const { rows: found } = await client.query(
      `SELECT id, code, pitch_id, status FROM bookings WHERE code = $1 FOR UPDATE`,
      [code],
    )
    if (found.length === 0) throw notFound('booking_not_found')
    const current = found[0]
    if (current.status !== 'confirmed') throw conflict('booking_not_confirmed')

    await client.query('UPDATE slots SET booking_id = NULL WHERE booking_id = $1', [current.id])

    const { rows: slots } = await client.query(
      `SELECT id, hour, price, booking_id
       FROM slots
       WHERE pitch_id = $1 AND slot_date = $2 AND hour = ANY($3::int[])
       ORDER BY hour
       FOR UPDATE`,
      [current.pitch_id, date, hours],
    )
    if (slots.length !== hours.length) throw notFound('slot_not_found')
    if (slots.some((slot) => slot.booking_id !== null)) throw conflict('slot_already_booked')

    const total = slots.reduce((sum, slot) => sum + slot.price, 0)

    const { rows: updated } = await client.query(
      `UPDATE bookings SET slot_date = $2, hours = $3, total = $4
       WHERE id = $1
       RETURNING id, code, status, slot_date::text AS slot_date, hours, total`,
      [current.id, date, hours, total],
    )

    await client.query('UPDATE slots SET booking_id = $1 WHERE id = ANY($2::int[])', [
      current.id,
      slots.map((slot) => slot.id),
    ])

    return updated[0]
  })

  res.json({ booking })
})

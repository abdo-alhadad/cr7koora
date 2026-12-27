import { query } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { notFound } from '../lib/httpError.js'
import { requireDate } from '../lib/validate.js'
import { isPastSlot } from '../lib/time.js'

export const listSlots = asyncHandler(async (req, res) => {
  const date = requireDate(req.query.date)
  const { slug } = req.params

  const { rows: venues } = await query('SELECT id, slug, name FROM venues WHERE slug = $1', [slug])
  if (venues.length === 0) throw notFound('venue_not_found')
  const [venue] = venues

  const { rows } = await query(
    `SELECT p.id AS pitch_id, p.name AS pitch_name, p.format,
            s.id AS slot_id, s.hour, s.price, s.booking_id
     FROM pitches p
     LEFT JOIN slots s ON s.pitch_id = p.id AND s.slot_date = $2
     WHERE p.venue_id = $1
     ORDER BY p.id, s.hour`,
    [venue.id, date],
  )

  const pitches = []
  for (const row of rows) {
    let pitch = pitches.find((item) => item.id === row.pitch_id)
    if (!pitch) {
      pitch = { id: row.pitch_id, name: row.pitch_name, format: row.format, slots: [] }
      pitches.push(pitch)
    }
    if (row.slot_id) {
      const past = isPastSlot(date, row.hour)
      pitch.slots.push({
        id: row.slot_id,
        hour: row.hour,
        price: row.price,
        past,
        taken: row.booking_id !== null && !past,
      })
    }
  }

  res.json({ venue: { slug: venue.slug, name: venue.name }, date, pitches })
})

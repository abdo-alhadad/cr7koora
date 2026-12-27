import { query } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { notFound } from '../lib/httpError.js'

const VENUE_SELECT = `
  SELECT v.slug, v.name, v.address, v.image, v.rating::float, v.reviews, v.kind,
         v.opens_at, v.closes_at, a.slug AS area_slug, a.name AS area_name
  FROM venues v
  JOIN areas a ON a.id = v.area_id`

async function attachPitches(venues) {
  if (venues.length === 0) return venues
  const slugs = venues.map((venue) => venue.slug)
  const { rows } = await query(
    `SELECT p.id, p.name, p.format, v.slug AS venue_slug
     FROM pitches p
     JOIN venues v ON v.id = p.venue_id
     WHERE v.slug = ANY($1)
     ORDER BY p.id`,
    [slugs],
  )
  return venues.map((venue) => ({
    ...venue,
    pitches: rows.filter((pitch) => pitch.venue_slug === venue.slug).map(({ venue_slug, ...pitch }) => pitch),
  }))
}

export const listVenues = asyncHandler(async (req, res) => {
  const { area, format } = req.query
  const conditions = []
  const params = []

  if (area && area !== 'all') {
    params.push(area)
    conditions.push(`a.slug = $${params.length}`)
  }
  if (format) {
    params.push(format)
    conditions.push(`EXISTS (SELECT 1 FROM pitches p2 WHERE p2.venue_id = v.id AND p2.format = $${params.length})`)
  }

  const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : ''
  const { rows } = await query(`${VENUE_SELECT}${where} ORDER BY v.rating DESC`, params)
  res.json({ venues: await attachPitches(rows) })
})

export const getVenue = asyncHandler(async (req, res) => {
  const { rows } = await query(`${VENUE_SELECT} WHERE v.slug = $1`, [req.params.slug])
  if (rows.length === 0) throw notFound('venue_not_found')
  const [venue] = await attachPitches(rows)
  res.json({ venue })
})

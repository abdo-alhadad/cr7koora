import { query } from '../db.js'
import { asyncHandler } from '../lib/asyncHandler.js'

export const listAreas = asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT a.slug, a.name, count(DISTINCT v.id)::int AS venues, count(DISTINCT p.id)::int AS pitches
     FROM areas a
     LEFT JOIN venues v ON v.area_id = a.id
     LEFT JOIN pitches p ON p.venue_id = v.id
     GROUP BY a.id
     ORDER BY a.id`,
  )
  res.json({ areas: rows })
})

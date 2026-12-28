import { badRequest } from './httpError.js'

export function requireFields(payload, fields) {
  const missing = fields.filter((field) => {
    const value = payload?.[field]
    return value === undefined || value === null || String(value).trim() === ''
  })
  if (missing.length) throw badRequest(`missing_fields:${missing.join(',')}`)
}

export function requirePhone(value) {
  const digits = String(value).replace(/\D/g, '')
  if (!/^01\d{9}$/.test(digits)) throw badRequest('invalid_phone')
  return digits
}

export function requireBookingPhone(value, expected) {
  const phone = requirePhone(value)
  if (phone !== expected) throw badRequest('invalid_cancellation_details')
  return phone
}

export function requireDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) throw badRequest('invalid_date')
  return value
}

export function requireHours(value) {
  const hours = Array.isArray(value) ? value.map(Number) : [Number(value)]
  const valid = hours.every((hour) => Number.isInteger(hour) && hour >= 0 && hour <= 23)
  if (!valid || hours.length === 0 || hours.length > 3) throw badRequest('invalid_hours')
  const sorted = [...new Set(hours)].sort((a, b) => a - b)
  const consecutive = sorted.every((hour, index) => index === 0 || hour === sorted[index - 1] + 1)
  if (!consecutive) throw badRequest('hours_not_consecutive')
  return sorted
}

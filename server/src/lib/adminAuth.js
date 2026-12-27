import { createHmac, timingSafeEqual } from 'node:crypto'
import { HttpError } from './httpError.js'

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000

function secret() {
  const value = process.env.ADMIN_PASSWORD
  if (!value || value.trim().length < 6) throw new HttpError(503, 'admin_disabled')
  return value
}

function sign(payload) {
  return createHmac('sha256', secret()).update(payload).digest('base64url')
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left))
  const b = Buffer.from(String(right))
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function checkPassword(candidate) {
  const given = String(candidate ?? '')
  if (given.length === 0) return false
  return safeEqual(given, secret())
}

export function issueToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS })).toString('base64url')
  return { token: `${payload}.${sign(payload)}`, expiresAt: new Date(Date.now() + TOKEN_TTL_MS).toISOString() }
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return false
  if (!safeEqual(signature, sign(payload))) return false
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return typeof exp === 'number' && exp > Date.now()
  } catch {
    return false
  }
}

export function requireAdmin(req, res, next) {
  try {
    const header = req.get('authorization') ?? ''
    const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : ''
    if (!verifyToken(token)) throw new HttpError(401, 'unauthorized')
    next()
  } catch (error) {
    next(error)
  }
}

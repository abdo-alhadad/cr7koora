const WINDOW_MS = 10 * 60 * 1000
const MAX_FAILURES = 5
const MAX_KEYS = 5000

const failures = new Map()

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    const first = forwarded.split(',')[0].trim()
    if (first) return first
  }
  return req.ip || req.socket?.remoteAddress || 'unknown'
}

function bucket(key, now) {
  if (failures.size > MAX_KEYS) {
    for (const [storedKey, stored] of failures) {
      if (now - stored.start > WINDOW_MS) failures.delete(storedKey)
    }
    if (failures.size > MAX_KEYS) failures.clear()
  }
  const existing = failures.get(key)
  if (!existing || now - existing.start > WINDOW_MS) {
    const fresh = { start: now, count: 0 }
    failures.set(key, fresh)
    return fresh
  }
  return existing
}

export function loginLimiter(req, res, next) {
  const now = Date.now()
  const key = clientIp(req)
  const current = bucket(key, now)
  if (current.count >= MAX_FAILURES) {
    const retryAfter = Math.max(1, Math.ceil((WINDOW_MS - (now - current.start)) / 1000))
    res.set('Retry-After', String(retryAfter))
    res.status(429).json({ error: 'too_many_attempts', retryAfter })
    return
  }
  req.loginLimitKey = key
  next()
}

export function registerLoginFailure(key) {
  if (!key) return
  const current = bucket(key, Date.now())
  current.count += 1
}

export function clearLoginFailures(key) {
  if (key) failures.delete(key)
}

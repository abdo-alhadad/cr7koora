const LOGIN_WINDOW_MS = 10 * 60 * 1000
const LOGIN_MAX_FAILURES = 5
const LOOKUP_WINDOW_MS = 60 * 1000
const LOOKUP_MAX_REQUESTS = 30
const CANCEL_WINDOW_MS = 10 * 60 * 1000
const CANCEL_MAX_REQUESTS = 5
const MAX_KEYS = 5000

const loginFailures = new Map()
const lookupRequests = new Map()
const cancellationRequests = new Map()

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    const first = forwarded.split(',')[0].trim()
    if (first) return first
  }
  return req.ip || req.socket?.remoteAddress || 'unknown'
}

function prune(store, windowMs, now) {
  if (store.size <= MAX_KEYS) return
  for (const [storedKey, stored] of store) {
    if (now - stored.start > windowMs) store.delete(storedKey)
  }
  if (store.size > MAX_KEYS) store.clear()
}

function bucket(store, windowMs, key, now) {
  prune(store, windowMs, now)
  const existing = store.get(key)
  if (!existing || now - existing.start > windowMs) {
    const fresh = { start: now, count: 0 }
    store.set(key, fresh)
    return fresh
  }
  return existing
}

function reject(res, windowMs, current, now, error, message) {
  const retryAfter = Math.max(1, Math.ceil((windowMs - (now - current.start)) / 1000))
  res.set('Retry-After', String(retryAfter))
  res.status(429).json({ error, retryAfter, ...(message ? { message } : {}) })
}

// Admin login: 5 failed attempts per IP per 10 minutes.
export function loginLimiter(req, res, next) {
  const now = Date.now()
  const key = clientIp(req)
  const current = bucket(loginFailures, LOGIN_WINDOW_MS, key, now)
  if (current.count >= LOGIN_MAX_FAILURES) {
    reject(res, LOGIN_WINDOW_MS, current, now, 'too_many_attempts')
    return
  }
  req.loginLimitKey = key
  next()
}

export function registerLoginFailure(key) {
  if (!key) return
  const current = bucket(loginFailures, LOGIN_WINDOW_MS, key, Date.now())
  current.count += 1
}

export function clearLoginFailures(key) {
  if (key) loginFailures.delete(key)
}

export function bookingCancellationLimiter(req, res, next) {
  const now = Date.now()
  const key = clientIp(req)
  const current = bucket(cancellationRequests, CANCEL_WINDOW_MS, key, now)
  if (current.count >= CANCEL_MAX_REQUESTS) {
    reject(
      res,
      CANCEL_WINDOW_MS,
      current,
      now,
      'too_many_cancel_attempts',
      'محاولات الإلغاء كثيرة. حاول مرة أخرى بعد انتهاء المهلة.',
    )
    return
  }
  current.count += 1
  next()
}

// Booking lookup: 30 requests per IP per minute.
export function bookingLookupLimiter(req, res, next) {
  const now = Date.now()
  const key = clientIp(req)
  const current = bucket(lookupRequests, LOOKUP_WINDOW_MS, key, now)
  if (current.count >= LOOKUP_MAX_REQUESTS) {
    reject(res, LOOKUP_WINDOW_MS, current, now, 'too_many_requests')
    return
  }
  current.count += 1
  next()
}

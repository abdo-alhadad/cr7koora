import test from 'node:test'
import assert from 'node:assert/strict'
import { bookingCancellationLimiter } from '../src/lib/rateLimit.js'
import { isCancellationAllowed } from '../src/lib/time.js'
import { requireBookingPhone } from '../src/lib/validate.js'

test('public cancellation closes after the three-hour cutoff in Cairo time', () => {
  const deadline = new Date('2026-12-28T12:00:00.000Z') // 14:00 in Cairo; slot starts at 17:00.
  assert.equal(isCancellationAllowed('2026-12-28', 17, deadline), true)
  assert.equal(isCancellationAllowed('2026-12-28', 17, new Date(deadline.getTime() + 1)), false)
  assert.equal(isCancellationAllowed('2026-12-28', 17, new Date(deadline.getTime() - 1)), true)
})

test('public cancellation requires the booking phone to match', () => {
  assert.equal(requireBookingPhone('010-1234-5678', '01012345678'), '01012345678')
  assert.throws(() => requireBookingPhone('011-1111-1111', '01012345678'), { message: 'invalid_cancellation_details' })
})

test('public cancellation limiter allows five attempts and rejects the sixth in its window', () => {
  const req = { headers: {}, ip: '192.0.2.123' }
  let allowed = 0
  const response = () => ({
    headers: {},
    statusCode: 200,
    body: null,
    set(name, value) { this.headers[name] = value; return this },
    status(code) { this.statusCode = code; return this },
    json(value) { this.body = value; return this },
  })

  for (let i = 0; i < 5; i += 1) {
    bookingCancellationLimiter(req, response(), () => { allowed += 1 })
  }
  const blocked = response()
  bookingCancellationLimiter(req, blocked, () => { allowed += 1 })

  assert.equal(allowed, 5)
  assert.equal(blocked.statusCode, 429)
  assert.equal(blocked.body.error, 'too_many_cancel_attempts')
  assert.ok(Number(blocked.headers['Retry-After']) > 0)
})

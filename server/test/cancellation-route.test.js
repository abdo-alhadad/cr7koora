import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { app } from '../src/app.js'

let server

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
})

after(async () => {
  if (!server) return
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  })
})

test('PATCH cancellation rejects a code-only request with a clear message before database access', async () => {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/bookings/TEST-CODE-ONLY/cancel`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  const payload = await response.json()

  assert.equal(response.status, 400)
  assert.equal(payload.error, 'cancel_phone_required')
  assert.equal(payload.message, 'أدخل رقم الموبايل المستخدم في الحجز.')
})

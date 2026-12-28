import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { areasRouter } from './routes/areas.js'
import { venuesRouter } from './routes/venues.js'
import { bookingsRouter } from './routes/bookings.js'
import { adminRouter } from './routes/admin.js'

export const app = express()

app.set('trust proxy', true)

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? '*' }))
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/areas', areasRouter)
app.use('/api/venues', venuesRouter)
app.use('/api/bookings', bookingsRouter)
app.use('/api/admin', adminRouter)

const clientDist = join(dirname(fileURLToPath(import.meta.url)), '../../client/dist')

if (existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(join(clientDist, 'index.html')))
}

app.use((req, res) => res.status(404).json({ error: 'not_found' }))

app.use((error, req, res, next) => {
  const status = error.status ?? 500
  if (status >= 500) console.error(error)
  const code = error.message ?? 'server_error'
  const messages = {
    cancel_phone_required: 'أدخل رقم الموبايل المستخدم في الحجز.',
    invalid_phone: 'رقم الموبايل غير صحيح. استخدم رقمًا مصريًا يبدأ بـ 01 ويتكون من 11 رقمًا.',
    invalid_cancellation_details: 'رقم الموبايل لا يطابق بيانات الحجز.',
    cancellation_window_closed: 'لا يمكن إلغاء الحجز خلال آخر 3 ساعات قبل موعده.',
    booking_not_found: 'رقم الحجز غير صحيح أو غير موجود.',
    booking_not_cancellable: 'لا يوجد موعد صالح لهذا الحجز لإلغائه من الموقع.',
    booking_already_cancelled: 'الحجز ملغي بالفعل.',
  }
  res.status(status).json({ error: code, ...(messages[code] ? { message: messages[code] } : {}) })
})

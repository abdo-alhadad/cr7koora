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
  res.status(status).json({ error: error.message ?? 'server_error' })
})

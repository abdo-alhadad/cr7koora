import { Router } from 'express'
import { requireAdmin } from '../lib/adminAuth.js'
import { loginLimiter } from '../lib/rateLimit.js'
import { cancelBooking, listBookings, login, rescheduleBooking } from '../controllers/adminController.js'

export const adminRouter = Router()

adminRouter.post('/login', loginLimiter, login)
adminRouter.get('/bookings', requireAdmin, listBookings)
adminRouter.post('/bookings/:code/cancel', requireAdmin, cancelBooking)
adminRouter.post('/bookings/:code/reschedule', requireAdmin, rescheduleBooking)

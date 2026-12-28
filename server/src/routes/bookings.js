import { Router } from 'express'
import { createBooking, getBooking, cancelBooking } from '../controllers/bookingsController.js'
import { bookingCancellationLimiter, bookingLookupLimiter } from '../lib/rateLimit.js'

export const bookingsRouter = Router()

bookingsRouter.post('/', createBooking)
bookingsRouter.get('/:code', bookingLookupLimiter, getBooking)
bookingsRouter.patch('/:code/cancel', bookingCancellationLimiter, cancelBooking)

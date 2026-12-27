import { Router } from 'express'
import { createBooking, getBooking, cancelBooking } from '../controllers/bookingsController.js'

export const bookingsRouter = Router()

bookingsRouter.post('/', createBooking)
bookingsRouter.get('/:code', getBooking)
bookingsRouter.patch('/:code/cancel', cancelBooking)

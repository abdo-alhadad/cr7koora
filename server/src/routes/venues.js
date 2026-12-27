import { Router } from 'express'
import { listVenues, getVenue } from '../controllers/venuesController.js'
import { listSlots } from '../controllers/slotsController.js'

export const venuesRouter = Router()

venuesRouter.get('/', listVenues)
venuesRouter.get('/:slug', getVenue)
venuesRouter.get('/:slug/slots', listSlots)

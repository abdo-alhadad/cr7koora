import { Router } from 'express'
import { listAreas } from '../controllers/areasController.js'

export const areasRouter = Router()

areasRouter.get('/', listAreas)

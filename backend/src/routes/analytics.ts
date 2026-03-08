import { Router } from 'express'
import { analyticsService } from '../services/analyticsService'

export const analyticsRouter = Router()

analyticsRouter.get('/', async (req, res, next) => {
  try {
    res.json(await analyticsService.get(req.userId))
  } catch (e) { next(e) }
})

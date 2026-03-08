import { Router } from 'express'
import { goalsService } from '../services/goalsService'

export const goalsRouter = Router()

goalsRouter.get('/', async (req, res, next) => {
  try { res.json(await goalsService.get(req.userId)) } catch (e) { next(e) }
})

goalsRouter.put('/', async (req, res, next) => {
  try { res.json(await goalsService.update(req.userId, req.body)) } catch (e) { next(e) }
})

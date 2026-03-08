import { Router } from 'express'
import { stepsService } from '../services/stepsService'

export const stepsRouter = Router()

stepsRouter.get('/', async (req, res, next) => {
  try {
    const days = Number(req.query.days) || 30
    res.json(await stepsService.list(req.userId, days))
  } catch (e) { next(e) }
})

// POST /steps — create or update (upsert by date)
stepsRouter.post('/', async (req, res, next) => {
  try {
    res.status(200).json(await stepsService.upsert(req.userId, req.body))
  } catch (e) { next(e) }
})

stepsRouter.delete('/:id', async (req, res, next) => {
  try {
    await stepsService.remove(req.userId, req.params.id)
    res.status(204).end()
  } catch (e) { next(e) }
})

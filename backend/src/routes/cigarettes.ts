import { Router } from 'express'
import { cigaretteService } from '../services/cigaretteService'

export const cigarettesRouter = Router()

cigarettesRouter.get('/', async (req, res, next) => {
  try {
    const days = Number(req.query.days) || 30
    res.json(await cigaretteService.list(req.userId, days))
  } catch (e) { next(e) }
})

cigarettesRouter.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await cigaretteService.create(req.userId))
  } catch (e) { next(e) }
})

cigarettesRouter.delete('/:id', async (req, res, next) => {
  try {
    await cigaretteService.remove(req.userId, req.params.id)
    res.status(204).end()
  } catch (e) { next(e) }
})

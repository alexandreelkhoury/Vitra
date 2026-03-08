import { Router } from 'express'
import { supplementService } from '../services/supplementService'

export const supplementsRouter = Router()

supplementsRouter.get('/', async (req, res, next) => {
  try {
    const days = Number(req.query.days) || 30
    res.json(await supplementService.list(req.userId, days))
  } catch (e) { next(e) }
})

supplementsRouter.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await supplementService.create(req.userId, req.body))
  } catch (e) { next(e) }
})

supplementsRouter.delete('/:id', async (req, res, next) => {
  try {
    await supplementService.remove(req.userId, req.params.id)
    res.status(204).end()
  } catch (e) { next(e) }
})

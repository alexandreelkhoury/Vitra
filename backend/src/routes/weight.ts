import { Router } from 'express'
import { weightService } from '../services/weightService'

export const weightRouter = Router()

weightRouter.get('/', async (req, res, next) => {
  try {
    res.json(await weightService.list(req.userId))
  } catch (e) { next(e) }
})

weightRouter.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await weightService.create(req.userId, req.body))
  } catch (e) { next(e) }
})

weightRouter.delete('/:id', async (req, res, next) => {
  try {
    await weightService.remove(req.userId, req.params.id)
    res.status(204).end()
  } catch (e) { next(e) }
})

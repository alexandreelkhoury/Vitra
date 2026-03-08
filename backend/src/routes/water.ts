import { Router } from 'express'
import { waterService } from '../services/waterService'

export const waterRouter = Router()

waterRouter.get('/', async (req, res, next) => {
  try { res.json(await waterService.list(req.userId)) } catch (e) { next(e) }
})

waterRouter.post('/', async (req, res, next) => {
  try { res.status(201).json(await waterService.create(req.userId)) } catch (e) { next(e) }
})

waterRouter.delete('/:id', async (req, res, next) => {
  try { await waterService.remove(req.userId, req.params.id); res.status(204).end() } catch (e) { next(e) }
})

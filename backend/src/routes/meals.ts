import { Router } from 'express'
import { mealService } from '../services/mealService'

export const mealsRouter = Router()

mealsRouter.get('/', async (req, res, next) => {
  try {
    const days = Number(req.query.days) || 30
    res.json(await mealService.list(req.userId, days))
  } catch (e) { next(e) }
})

mealsRouter.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await mealService.create(req.userId, req.body))
  } catch (e) { next(e) }
})

mealsRouter.delete('/:id', async (req, res, next) => {
  try {
    await mealService.remove(req.userId, req.params.id)
    res.status(204).end()
  } catch (e) { next(e) }
})

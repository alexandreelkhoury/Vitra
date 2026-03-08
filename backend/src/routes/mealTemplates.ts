import { Router } from 'express'
import { mealTemplateService } from '../services/mealTemplateService'

export const mealTemplatesRouter = Router()

mealTemplatesRouter.get('/', async (req, res, next) => {
  try { res.json(await mealTemplateService.list(req.userId)) } catch (e) { next(e) }
})

mealTemplatesRouter.post('/', async (req, res, next) => {
  try { res.status(201).json(await mealTemplateService.create(req.userId, req.body)) } catch (e) { next(e) }
})

mealTemplatesRouter.delete('/:id', async (req, res, next) => {
  try { await mealTemplateService.remove(req.userId, req.params.id); res.status(204).end() } catch (e) { next(e) }
})

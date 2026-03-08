import { Router } from 'express'
import { profileService } from '../services/profileService'

export const profileRouter = Router()

profileRouter.get('/', async (req, res, next) => {
  try {
    res.json(await profileService.get(req.userId))
  } catch (e) { next(e) }
})

profileRouter.put('/', async (req, res, next) => {
  try {
    res.json(await profileService.update(req.userId, req.body))
  } catch (e) { next(e) }
})

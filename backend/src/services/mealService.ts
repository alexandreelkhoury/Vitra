import { z } from 'zod'
import { mealRepository } from '../repositories/mealRepository'
import { AppError } from '../middleware/errorHandler'
import type { Meal } from '../types'

const CreateMealSchema = z.object({
  name:     z.string().min(1).max(200),
  calories: z.number().int().min(0).max(10000),
  protein:  z.number().min(0).max(500).default(0),
  carbs:    z.number().min(0).max(500).default(0),
  fat:      z.number().min(0).max(500).default(0),
})

export const mealService = {
  async list(userId: string, days = 30): Promise<Meal[]> {
    return mealRepository.findByUser(userId, days)
  },

  async create(userId: string, body: unknown): Promise<Meal> {
    const data = CreateMealSchema.safeParse(body)
    if (!data.success) throw new AppError(400, data.error.issues[0].message)
    return mealRepository.create(userId, data.data)
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await mealRepository.delete(id, userId)
    if (!deleted) throw new AppError(404, 'Meal not found')
  },
}

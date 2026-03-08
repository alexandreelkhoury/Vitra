import { z } from 'zod'
import { mealTemplateRepository, type MealTemplateRow } from '../repositories/mealTemplateRepository'
import { AppError } from '../middleware/errorHandler'

const CreateSchema = z.object({
  name:     z.string().min(1).max(200),
  calories: z.number().int().min(0).max(10000),
  protein:  z.number().min(0).max(500).default(0),
  carbs:    z.number().min(0).max(500).default(0),
  fat:      z.number().min(0).max(500).default(0),
})

export const mealTemplateService = {
  async list(userId: string): Promise<MealTemplateRow[]> {
    return mealTemplateRepository.findByUser(userId)
  },

  async create(userId: string, body: unknown): Promise<MealTemplateRow> {
    const data = CreateSchema.safeParse(body)
    if (!data.success) throw new AppError(400, data.error.issues[0].message)
    return mealTemplateRepository.create(userId, data.data)
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await mealTemplateRepository.delete(id, userId)
    if (!deleted) throw new AppError(404, 'Template not found')
  },
}

import { z } from 'zod'
import { goalsRepository, type GoalsRow } from '../repositories/goalsRepository'
import { AppError } from '../middleware/errorHandler'

const UpdateSchema = z.object({
  calories: z.number().int().min(500).max(10000).optional(),
  protein:  z.number().min(0).max(500).optional(),
  carbs:    z.number().min(0).max(1000).optional(),
  fat:      z.number().min(0).max(500).optional(),
  steps:    z.number().int().min(0).max(100000).optional(),
  water:    z.number().int().min(0).max(30).optional(),
})

export const goalsService = {
  async get(userId: string): Promise<GoalsRow> {
    return goalsRepository.findByUser(userId)
  },

  async update(userId: string, body: unknown): Promise<GoalsRow> {
    const data = UpdateSchema.safeParse(body)
    if (!data.success) throw new AppError(400, data.error.issues[0].message)
    return goalsRepository.upsert(userId, data.data)
  },
}

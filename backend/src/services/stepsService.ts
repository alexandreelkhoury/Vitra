import { z } from 'zod'
import { stepsRepository } from '../repositories/stepsRepository'
import { AppError } from '../middleware/errorHandler'
import type { StepsEntry } from '../types'

const UpsertSchema = z.object({
  date:  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  steps: z.number().int().min(0).max(200_000),
})

export const stepsService = {
  async list(userId: string, days = 30): Promise<StepsEntry[]> {
    return stepsRepository.findByUser(userId, days)
  },

  async upsert(userId: string, body: unknown): Promise<StepsEntry> {
    const data = UpsertSchema.safeParse(body)
    if (!data.success) throw new AppError(400, data.error.issues[0].message)
    return stepsRepository.upsert(userId, data.data.date, data.data.steps)
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await stepsRepository.delete(id, userId)
    if (!deleted) throw new AppError(404, 'Steps entry not found')
  },
}

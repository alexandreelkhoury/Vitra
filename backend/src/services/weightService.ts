import { z } from 'zod'
import { weightRepository } from '../repositories/weightRepository'
import { AppError } from '../middleware/errorHandler'
import type { WeightEntry } from '../types'

const CreateSchema = z.object({
  weight: z.number().positive().max(500),
})

export const weightService = {
  async list(userId: string): Promise<WeightEntry[]> {
    return weightRepository.findByUser(userId)
  },

  async create(userId: string, body: unknown): Promise<WeightEntry> {
    const data = CreateSchema.safeParse(body)
    if (!data.success) throw new AppError(400, data.error.issues[0].message)
    return weightRepository.create(userId, data.data.weight)
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await weightRepository.delete(id, userId)
    if (!deleted) throw new AppError(404, 'Weight entry not found')
  },
}

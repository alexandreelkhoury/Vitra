import { z } from 'zod'
import { supplementRepository } from '../repositories/supplementRepository'
import { AppError } from '../middleware/errorHandler'
import type { SupplementLog } from '../types'

const CreateSchema = z.object({
  name:   z.string().min(1).max(100),
  dosage: z.number().positive(),
  unit:   z.enum(['mg', 'g', 'IU', 'mcg', 'ml']).default('mg'),
})

export const supplementService = {
  async list(userId: string, days = 30): Promise<SupplementLog[]> {
    return supplementRepository.findByUser(userId, days)
  },

  async create(userId: string, body: unknown): Promise<SupplementLog> {
    const data = CreateSchema.safeParse(body)
    if (!data.success) throw new AppError(400, data.error.issues[0].message)
    return supplementRepository.create(userId, data.data)
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await supplementRepository.delete(id, userId)
    if (!deleted) throw new AppError(404, 'Supplement log not found')
  },
}

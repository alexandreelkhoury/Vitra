import { waterRepository, type WaterRow } from '../repositories/waterRepository'
import { AppError } from '../middleware/errorHandler'

export const waterService = {
  async list(userId: string, days = 30): Promise<WaterRow[]> {
    return waterRepository.findByUser(userId, days)
  },

  async create(userId: string): Promise<WaterRow> {
    return waterRepository.create(userId)
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await waterRepository.delete(id, userId)
    if (!deleted) throw new AppError(404, 'Water log not found')
  },
}

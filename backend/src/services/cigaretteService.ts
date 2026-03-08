import { cigaretteRepository } from '../repositories/cigaretteRepository'
import { AppError } from '../middleware/errorHandler'
import type { CigaretteLog } from '../types'

export const cigaretteService = {
  async list(userId: string, days = 30): Promise<CigaretteLog[]> {
    return cigaretteRepository.findByUser(userId, days)
  },

  async create(userId: string): Promise<CigaretteLog> {
    return cigaretteRepository.create(userId)
  },

  async remove(userId: string, id: string): Promise<void> {
    const deleted = await cigaretteRepository.delete(id, userId)
    if (!deleted) throw new AppError(404, 'Cigarette log not found')
  },
}

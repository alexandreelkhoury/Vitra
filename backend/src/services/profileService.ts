import { z } from 'zod'
import { profileRepository } from '../repositories/profileRepository'
import { AppError } from '../middleware/errorHandler'
import type { Profile } from '../types'

const UpdateSchema = z.object({
  height:         z.number().positive().max(300).optional(),
  weight:         z.number().positive().max(500).optional(),
  age:            z.number().int().min(1).max(120).optional(),
  gender:         z.enum(['male', 'female']).optional(),
  activity_level: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).optional(),
})

const DEFAULT_PROFILE: Profile = {
  height: 175,
  weight: 75,
  age: 30,
  gender: 'male',
  activity_level: 'moderate',
}

export const profileService = {
  async get(userId: string): Promise<Profile> {
    return (await profileRepository.findByUser(userId)) ?? DEFAULT_PROFILE
  },

  async update(userId: string, body: unknown): Promise<Profile> {
    const data = UpdateSchema.safeParse(body)
    if (!data.success) throw new AppError(400, data.error.issues[0].message)
    if (Object.keys(data.data).length === 0) throw new AppError(400, 'No fields to update')
    return profileRepository.upsert(userId, data.data)
  },
}

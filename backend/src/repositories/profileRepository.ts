import { pool } from '../db/client'
import type { Profile } from '../types'

export const profileRepository = {
  async findByUser(userId: string): Promise<Profile | null> {
    const { rows } = await pool.query<Profile>(
      `SELECT height, weight, age, gender, activity_level
       FROM profiles
       WHERE id = $1`,
      [userId]
    )
    return rows[0] ?? null
  },

  async upsert(userId: string, data: Partial<Profile>): Promise<Profile> {
    const { rows } = await pool.query<Profile>(
      `INSERT INTO profiles (id, height, weight, age, gender, activity_level)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE
         SET height         = EXCLUDED.height,
             weight         = EXCLUDED.weight,
             age            = EXCLUDED.age,
             gender         = EXCLUDED.gender,
             activity_level = EXCLUDED.activity_level,
             updated_at     = now()
       RETURNING height, weight, age, gender, activity_level`,
      [
        userId,
        data.height   ?? 175,
        data.weight   ?? 75,
        data.age      ?? 30,
        data.gender   ?? 'male',
        data.activity_level ?? 'moderate',
      ]
    )
    return rows[0]
  },
}

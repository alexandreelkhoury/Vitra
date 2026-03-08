import { pool } from '../db/client'

export interface GoalsRow {
  calories: number
  protein: number
  carbs: number
  fat: number
  steps: number
  water: number
}

const DEFAULTS: GoalsRow = {
  calories: 2000, protein: 150, carbs: 200, fat: 70, steps: 10000, water: 8,
}

export const goalsRepository = {
  async findByUser(userId: string): Promise<GoalsRow> {
    const { rows } = await pool.query<GoalsRow>(
      `SELECT calories, protein, carbs, fat, steps, water
       FROM daily_goals
       WHERE user_id = $1`,
      [userId]
    )
    return rows[0] ?? DEFAULTS
  },

  async upsert(userId: string, data: Partial<GoalsRow>): Promise<GoalsRow> {
    const current = await this.findByUser(userId)
    const merged = { ...current, ...data }
    const { rows } = await pool.query<GoalsRow>(
      `INSERT INTO daily_goals (user_id, calories, protein, carbs, fat, steps, water)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (user_id) DO UPDATE
         SET calories   = EXCLUDED.calories,
             protein    = EXCLUDED.protein,
             carbs      = EXCLUDED.carbs,
             fat        = EXCLUDED.fat,
             steps      = EXCLUDED.steps,
             water      = EXCLUDED.water,
             updated_at = now()
       RETURNING calories, protein, carbs, fat, steps, water`,
      [userId, merged.calories, merged.protein, merged.carbs, merged.fat, merged.steps, merged.water]
    )
    return rows[0]
  },
}

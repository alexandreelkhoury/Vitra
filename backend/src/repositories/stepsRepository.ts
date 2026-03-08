import { pool } from '../db/client'
import type { StepsEntry } from '../types'

export const stepsRepository = {
  async findByUser(userId: string, days = 30): Promise<StepsEntry[]> {
    const { rows } = await pool.query<StepsEntry>(
      `SELECT id, steps, date::text AS date
       FROM steps_entries
       WHERE user_id = $1
         AND date >= current_date - ($2 || ' days')::interval
       ORDER BY date DESC`,
      [userId, days]
    )
    return rows
  },

  // Upsert: one entry per (user, date)
  async upsert(userId: string, date: string, steps: number): Promise<StepsEntry> {
    const { rows } = await pool.query<StepsEntry>(
      `INSERT INTO steps_entries (user_id, date, steps)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, date)
       DO UPDATE SET steps = EXCLUDED.steps
       RETURNING id, steps, date::text AS date`,
      [userId, date, steps]
    )
    return rows[0]
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `DELETE FROM steps_entries WHERE id = $1 AND user_id = $2`,
      [id, userId]
    )
    return (rowCount ?? 0) > 0
  },
}

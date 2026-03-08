import { pool } from '../db/client'
import type { WeightEntry } from '../types'

export const weightRepository = {
  async findByUser(userId: string): Promise<WeightEntry[]> {
    const { rows } = await pool.query<WeightEntry>(
      `SELECT id, weight, logged_at
       FROM weight_entries
       WHERE user_id = $1
       ORDER BY logged_at DESC`,
      [userId]
    )
    return rows
  },

  async create(userId: string, weight: number): Promise<WeightEntry> {
    const { rows } = await pool.query<WeightEntry>(
      `INSERT INTO weight_entries (user_id, weight)
       VALUES ($1, $2)
       RETURNING id, weight, logged_at`,
      [userId, weight]
    )
    return rows[0]
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `DELETE FROM weight_entries WHERE id = $1 AND user_id = $2`,
      [id, userId]
    )
    return (rowCount ?? 0) > 0
  },

  // Last N entries for chart (ordered ascending for display)
  async lastN(userId: string, n = 30): Promise<WeightEntry[]> {
    const { rows } = await pool.query<WeightEntry>(
      `SELECT id, weight, logged_at
       FROM (
         SELECT id, weight, logged_at
         FROM weight_entries
         WHERE user_id = $1
         ORDER BY logged_at DESC
         LIMIT $2
       ) sub
       ORDER BY logged_at ASC`,
      [userId, n]
    )
    return rows
  },
}

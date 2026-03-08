import { pool } from '../db/client'
import type { SupplementLog } from '../types'

export const supplementRepository = {
  async findByUser(userId: string, days = 30): Promise<SupplementLog[]> {
    const { rows } = await pool.query<SupplementLog>(
      `SELECT id, name, dosage, unit, logged_at
       FROM supplement_logs
       WHERE user_id = $1
         AND logged_at >= now() - ($2 || ' days')::interval
       ORDER BY logged_at DESC`,
      [userId, days]
    )
    return rows
  },

  async create(
    userId: string,
    data: Omit<SupplementLog, 'id' | 'logged_at'>
  ): Promise<SupplementLog> {
    const { rows } = await pool.query<SupplementLog>(
      `INSERT INTO supplement_logs (user_id, name, dosage, unit)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, dosage, unit, logged_at`,
      [userId, data.name, data.dosage, data.unit]
    )
    return rows[0]
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `DELETE FROM supplement_logs WHERE id = $1 AND user_id = $2`,
      [id, userId]
    )
    return (rowCount ?? 0) > 0
  },

  // Frequency count per supplement name — last 30 days
  async frequencyByUser(userId: string): Promise<{ name: string; count: number }[]> {
    const { rows } = await pool.query(
      `SELECT name, COUNT(*)::int AS count
       FROM supplement_logs
       WHERE user_id = $1
         AND logged_at >= now() - interval '30 days'
       GROUP BY name
       ORDER BY count DESC`,
      [userId]
    )
    return rows
  },
}

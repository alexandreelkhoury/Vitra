import { pool } from '../db/client'
import type { CigaretteLog } from '../types'

export const cigaretteRepository = {
  async findByUser(userId: string, days = 30): Promise<CigaretteLog[]> {
    const { rows } = await pool.query<CigaretteLog>(
      `SELECT id, logged_at
       FROM cigarette_logs
       WHERE user_id = $1
         AND logged_at >= now() - ($2 || ' days')::interval
       ORDER BY logged_at DESC`,
      [userId, days]
    )
    return rows
  },

  async create(userId: string): Promise<CigaretteLog> {
    const { rows } = await pool.query<CigaretteLog>(
      `INSERT INTO cigarette_logs (user_id)
       VALUES ($1)
       RETURNING id, logged_at`,
      [userId]
    )
    return rows[0]
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `DELETE FROM cigarette_logs WHERE id = $1 AND user_id = $2`,
      [id, userId]
    )
    return (rowCount ?? 0) > 0
  },

  async countByUser(userId: string): Promise<number> {
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS total FROM cigarette_logs WHERE user_id = $1`,
      [userId]
    )
    return rows[0].total
  },
}

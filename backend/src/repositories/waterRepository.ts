import { pool } from '../db/client'

export interface WaterRow { id: string; logged_at: string }

export const waterRepository = {
  async findByUser(userId: string, days = 30): Promise<WaterRow[]> {
    const { rows } = await pool.query<WaterRow>(
      `SELECT id, logged_at
       FROM water_logs
       WHERE user_id = $1
         AND logged_at >= now() - ($2 || ' days')::interval
       ORDER BY logged_at DESC`,
      [userId, days]
    )
    return rows
  },

  async create(userId: string): Promise<WaterRow> {
    const { rows } = await pool.query<WaterRow>(
      `INSERT INTO water_logs (user_id) VALUES ($1) RETURNING id, logged_at`,
      [userId]
    )
    return rows[0]
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `DELETE FROM water_logs WHERE id = $1 AND user_id = $2`,
      [id, userId]
    )
    return (rowCount ?? 0) > 0
  },
}

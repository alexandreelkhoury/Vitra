import { pool } from '../db/client'
import type { Meal } from '../types'

export const mealRepository = {
  async findByUser(userId: string, days = 30): Promise<Meal[]> {
    const { rows } = await pool.query<Meal>(
      `SELECT id, name, calories, protein, carbs, fat, logged_at
       FROM meals
       WHERE user_id = $1
         AND logged_at >= now() - ($2 || ' days')::interval
       ORDER BY logged_at DESC`,
      [userId, days]
    )
    return rows
  },

  async create(
    userId: string,
    data: Omit<Meal, 'id' | 'logged_at'>
  ): Promise<Meal> {
    const { rows } = await pool.query<Meal>(
      `INSERT INTO meals (user_id, name, calories, protein, carbs, fat)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, calories, protein, carbs, fat, logged_at`,
      [userId, data.name, data.calories, data.protein, data.carbs, data.fat]
    )
    return rows[0]
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `DELETE FROM meals WHERE id = $1 AND user_id = $2`,
      [id, userId]
    )
    return (rowCount ?? 0) > 0
  },

  // Used by analytics — aggregate calories per day over 30 days
  async dailyCaloriesByUser(userId: string): Promise<{ date: string; calories: number }[]> {
    const { rows } = await pool.query(
      `SELECT logged_at::date::text AS date,
              SUM(calories)::int     AS calories
       FROM meals
       WHERE user_id = $1
         AND logged_at >= now() - interval '30 days'
       GROUP BY logged_at::date
       ORDER BY date`,
      [userId]
    )
    return rows
  },

  // Macro breakdown per day — last 14 days
  async dailyMacrosByUser(userId: string): Promise<{ date: string; protein: number; carbs: number; fat: number }[]> {
    const { rows } = await pool.query(
      `SELECT logged_at::date::text AS date,
              SUM(protein)::numeric  AS protein,
              SUM(carbs)::numeric    AS carbs,
              SUM(fat)::numeric      AS fat
       FROM meals
       WHERE user_id = $1
         AND logged_at >= now() - interval '14 days'
       GROUP BY logged_at::date
       ORDER BY date`,
      [userId]
    )
    return rows
  },
}

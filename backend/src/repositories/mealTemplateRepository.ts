import { pool } from '../db/client'

export interface MealTemplateRow {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export const mealTemplateRepository = {
  async findByUser(userId: string): Promise<MealTemplateRow[]> {
    const { rows } = await pool.query<MealTemplateRow>(
      `SELECT id, name, calories, protein, carbs, fat
       FROM meal_templates
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    )
    return rows
  },

  async create(userId: string, data: Omit<MealTemplateRow, 'id'>): Promise<MealTemplateRow> {
    const { rows } = await pool.query<MealTemplateRow>(
      `INSERT INTO meal_templates (user_id, name, calories, protein, carbs, fat)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, calories, protein, carbs, fat`,
      [userId, data.name, data.calories, data.protein, data.carbs, data.fat]
    )
    return rows[0]
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `DELETE FROM meal_templates WHERE id = $1 AND user_id = $2`,
      [id, userId]
    )
    return (rowCount ?? 0) > 0
  },
}

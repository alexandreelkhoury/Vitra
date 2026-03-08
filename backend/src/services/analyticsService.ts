import { mealRepository } from '../repositories/mealRepository'
import { supplementRepository } from '../repositories/supplementRepository'
import { cigaretteRepository } from '../repositories/cigaretteRepository'
import { profileRepository } from '../repositories/profileRepository'
import type { AnalyticsData } from '../types'

function calcMaintenance(p: { weight: number; height: number; age: number; gender: string; activity_level: string }): number {
  const multipliers: Record<string, number> = {
    sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9,
  }
  const bmr = p.gender === 'male'
    ? 10 * p.weight + 6.25 * p.height - 5 * p.age + 5
    : 10 * p.weight + 6.25 * p.height - 5 * p.age - 161
  return Math.round(bmr * (multipliers[p.activity_level] ?? 1.55))
}

export const analyticsService = {
  async get(userId: string): Promise<AnalyticsData> {
    const [dailyCals, macros14, suppFreq, totalCigs, profile] = await Promise.all([
      mealRepository.dailyCaloriesByUser(userId),
      mealRepository.dailyMacrosByUser(userId),
      supplementRepository.frequencyByUser(userId),
      cigaretteRepository.countByUser(userId),
      profileRepository.findByUser(userId),
    ])

    const maintenance = profile ? calcMaintenance(profile) : 0

    // Build 30-day calendar
    const calMap = new Map(dailyCals.map((r) => [r.date, r.calories]))
    const deficitData: AnalyticsData['deficitData'] = []
    let deficitSum = 0
    let deficitCount = 0

    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const date = d.toISOString().split('T')[0]
      const calories = calMap.get(date) ?? 0
      const deficit = calories > 0 ? maintenance - calories : null
      if (deficit !== null) { deficitSum += deficit; deficitCount++ }
      deficitData.push({ date, calories, deficit })
    }

    // Fasting sessions: detect gaps >= 4h between consecutive meals
    // Computed from calorie data proxy (simplified) — would need raw timestamps for exact fasting
    // Placeholder: return empty; the frontend computes this from meals array
    const fastingData: AnalyticsData['fastingData'] = []

    return {
      deficitData,
      macrosData: macros14,
      fastingData,
      suppFreq,
      totals: {
        calories: dailyCals.reduce((s, r) => s + r.calories, 0),
        meals: 0, // available from meals list
        cigarettes: totalCigs,
        avgDeficit: deficitCount > 0 ? deficitSum / deficitCount : 0,
        fastingSessions16h: 0,
        totalFastSessions: 0,
      },
    }
  },
}

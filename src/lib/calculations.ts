import type { UserProfile, Meal, WeightEntry, FastSession, ActivityLevel } from '../types'

export interface Macros {
  calories: number
  protein: number
  carbs: number
  fat: number
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

export function calculateMaintenance(profile: UserProfile): number {
  // Mifflin-St Jeor
  let bmr: number
  if (profile.gender === 'male') {
    bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5
  } else {
    bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161
  }
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel])
}

export function calculateDeficit(consumed: number, maintenance: number): number {
  return maintenance - consumed
}

// 7700 kcal = 1 kg fat
export function projectedWeightLoss(dailyDeficit: number) {
  const perDay = dailyDeficit / 7700
  return {
    daily: perDay,
    weekly: perDay * 7,
    monthly: perDay * 30,
  }
}

export function getToday(): string {
  return new Date().toISOString().split('T')[0]
}

export function formatDate(iso: string, locale = 'fr-FR'): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  })
}

export function formatTime(iso: string, locale = 'fr-FR'): string {
  return new Date(iso).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Formats a YYYY-MM-DD date string for display
export function formatDay(date: string, locale = 'fr-FR'): string {
  return formatDate(date + 'T00:00:00', locale)
}

export function getMealsForDate(meals: Meal[], date: string): Meal[] {
  return meals.filter((m) => m.timestamp.startsWith(date))
}

export function getTotalCalories(meals: Meal[]): number {
  return meals.reduce((sum, m) => sum + m.calories, 0)
}

// Single-pass macro sum — avoids 3 separate .reduce() calls
export function sumMacros(meals: Meal[]): Macros {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )
}

export function computeFastSessions(meals: Meal[]): FastSession[] {
  if (meals.length < 2) return []
  const sorted = [...meals].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  )
  const sessions: FastSession[] = []
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i].timestamp
    const end = sorted[i + 1].timestamp
    const ms = new Date(end).getTime() - new Date(start).getTime()
    const durationHours = ms / 3600000
    if (durationHours >= 4) {
      sessions.push({ start, end, durationHours })
    }
  }
  return sessions
}

export function getCurrentFastDuration(meals: Meal[]): number | null {
  if (meals.length === 0) return null
  const sorted = [...meals].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )
  const lastMeal = new Date(sorted[0].timestamp)
  const now = new Date()
  const ms = now.getTime() - lastMeal.getTime()
  return ms / 3600000
}

export function groupByDay<T extends { timestamp: string }>(items: T[]): Record<string, T[]> {
  return items.reduce((acc, item) => {
    const day = item.timestamp.split('T')[0]
    if (!acc[day]) acc[day] = []
    acc[day].push(item)
    return acc
  }, {} as Record<string, T[]>)
}

export function getLast30Days(): string[] {
  const days: string[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

export function getLatestWeight(entries: WeightEntry[]): number | null {
  if (entries.length === 0) return null
  const sorted = [...entries].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )
  return sorted[0].weight
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

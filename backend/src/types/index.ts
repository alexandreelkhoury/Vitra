export interface Meal {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  logged_at: string
}

export interface SupplementLog {
  id: string
  name: string
  dosage: number
  unit: string
  logged_at: string
}

export interface CigaretteLog {
  id: string
  logged_at: string
}

export interface WeightEntry {
  id: string
  weight: number
  logged_at: string
}

export interface StepsEntry {
  id: string
  steps: number
  date: string
}

export interface Profile {
  height: number
  weight: number
  age: number
  gender: 'male' | 'female'
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
}

export interface AnalyticsData {
  deficitData: { date: string; calories: number; deficit: number | null }[]
  macrosData: { date: string; protein: number; carbs: number; fat: number }[]
  fastingData: { date: string; hours: number }[]
  suppFreq: { name: string; count: number }[]
  totals: {
    calories: number
    meals: number
    cigarettes: number
    avgDeficit: number
    fastingSessions16h: number
    totalFastSessions: number
  }
}

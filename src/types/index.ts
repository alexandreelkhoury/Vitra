export interface Meal {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  timestamp: string
}

export interface SupplementLog {
  id: string
  name: string
  dosage: number
  unit: string
  timestamp: string
}

export interface CigaretteLog {
  id: string
  timestamp: string
}

export interface WeightEntry {
  id: string
  weight: number
  timestamp: string
}

export interface StepsEntry {
  id: string
  steps: number
  date: string
}

export interface WaterLog {
  id: string
  timestamp: string
}

export interface MealTemplate {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface DailyGoals {
  calories: number
  protein: number
  carbs: number
  fat: number
  steps: number
  water: number
}

export interface UserProfile {
  height: number
  weight: number
  age: number
  gender: 'male' | 'female'
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
}

export interface FastSession {
  start: string
  end?: string
  durationHours?: number
}

export type ActivityLevel = UserProfile['activityLevel']

export const SUPPLEMENTS = [
  { name: 'Zinc',       defaultDosage: 15,   unit: 'mg'  },
  { name: 'Vitamin D',  defaultDosage: 2000, unit: 'IU'  },
  { name: 'Magnesium',  defaultDosage: 300,  unit: 'mg'  },
  { name: 'Creatine',   defaultDosage: 5,    unit: 'g'   },
  { name: 'Protein',    defaultDosage: 30,   unit: 'g'   },
  { name: 'Vitamin C',  defaultDosage: 500,  unit: 'mg'  },
  { name: 'Omega-3',    defaultDosage: 1000, unit: 'mg'  },
  { name: 'B12',        defaultDosage: 1000, unit: 'mcg' },
] as const

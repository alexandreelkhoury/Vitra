import { http } from './client'
import type { Meal, SupplementLog, CigaretteLog, WeightEntry, StepsEntry, WaterLog, MealTemplate, DailyGoals, UserProfile } from '../types'

// backend uses `logged_at`, frontend uses `timestamp`
const toMeal       = (r: any): Meal         => ({ id: r.id, name: r.name, calories: +r.calories, protein: +r.protein, carbs: +r.carbs, fat: +r.fat, timestamp: r.logged_at })
const toSupplement = (r: any): SupplementLog => ({ id: r.id, name: r.name, dosage: +r.dosage, unit: r.unit, timestamp: r.logged_at })
const toCigarette  = (r: any): CigaretteLog => ({ id: r.id, timestamp: r.logged_at })
const toWeight     = (r: any): WeightEntry  => ({ id: r.id, weight: +r.weight, timestamp: r.logged_at })
const toSteps      = (r: any): StepsEntry   => ({ id: r.id, steps: +r.steps, date: r.date })
const toWater      = (r: any): WaterLog     => ({ id: r.id, timestamp: r.logged_at })
const toTemplate   = (r: any): MealTemplate => ({ id: r.id, name: r.name, calories: +r.calories, protein: +r.protein, carbs: +r.carbs, fat: +r.fat })
const toGoals      = (r: any): DailyGoals  => ({ calories: +r.calories, protein: +r.protein, carbs: +r.carbs, fat: +r.fat, steps: +r.steps, water: +r.water })
const toProfile    = (r: any): UserProfile => ({ height: +r.height, weight: +r.weight, age: +r.age, gender: r.gender, activityLevel: r.activity_level })

export const api = {
  meals: {
    list:   ()                                          => http.get<any[]>('/meals').then(rs => rs.map(toMeal)),
    create: (data: Omit<Meal, 'id' | 'timestamp'>)     => http.post<any>('/meals', data).then(toMeal),
    remove: (id: string)                               => http.delete(`/meals/${id}`),
  },
  supplements: {
    list:   ()                                               => http.get<any[]>('/supplements').then(rs => rs.map(toSupplement)),
    create: (data: Omit<SupplementLog, 'id' | 'timestamp'>) => http.post<any>('/supplements', data).then(toSupplement),
    remove: (id: string)                                    => http.delete(`/supplements/${id}`),
  },
  cigarettes: {
    list:   ()           => http.get<any[]>('/cigarettes').then(rs => rs.map(toCigarette)),
    create: ()           => http.post<any>('/cigarettes', {}).then(toCigarette),
    remove: (id: string) => http.delete(`/cigarettes/${id}`),
  },
  weight: {
    list:   ()                => http.get<any[]>('/weight').then(rs => rs.map(toWeight)),
    create: (weight: number)  => http.post<any>('/weight', { weight }).then(toWeight),
    remove: (id: string)      => http.delete(`/weight/${id}`),
  },
  steps: {
    list:   ()                               => http.get<any[]>('/steps').then(rs => rs.map(toSteps)),
    upsert: (date: string, steps: number)    => http.post<any>('/steps', { date, steps }).then(toSteps),
    remove: (id: string)                     => http.delete(`/steps/${id}`),
  },
  water: {
    list:   ()           => http.get<any[]>('/water').then(rs => rs.map(toWater)),
    create: ()           => http.post<any>('/water', {}).then(toWater),
    remove: (id: string) => http.delete(`/water/${id}`),
  },
  templates: {
    list:   ()                                           => http.get<any[]>('/meal-templates').then(rs => rs.map(toTemplate)),
    create: (data: Omit<MealTemplate, 'id'>)             => http.post<any>('/meal-templates', data).then(toTemplate),
    remove: (id: string)                                 => http.delete(`/meal-templates/${id}`),
  },
  goals: {
    get:    ()                        => http.get<any>('/goals').then(toGoals),
    update: (data: Partial<DailyGoals>) => http.put<any>('/goals', data).then(toGoals),
  },
  profile: {
    get:    ()                           => http.get<any>('/profile').then(toProfile),
    update: (data: Partial<UserProfile>) => http.put<any>('/profile', {
      height: data.height, weight: data.weight, age: data.age,
      gender: data.gender, activity_level: data.activityLevel,
    }).then(toProfile),
  },
}

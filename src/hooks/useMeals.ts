import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { Meal } from '../types'
import { nanoid } from '../lib/nanoid'

const KEY = ['meals'] as const

export function useMeals() {
  return useQuery({ queryKey: KEY, queryFn: api.meals.list, staleTime: 5 * 60_000 })
}

export function useAddMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.meals.create,
    onMutate: async (data) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<Meal[]>(KEY)
      const temp: Meal = { ...data, id: `temp_${nanoid()}`, timestamp: new Date().toISOString() }
      qc.setQueryData<Meal[]>(KEY, (old = []) => [temp, ...old])
      return { prev, tempId: temp.id }
    },
    onSuccess: (created, _v, ctx) => {
      qc.setQueryData<Meal[]>(KEY, (old = []) => old.map(m => m.id === ctx?.tempId ? created : m))
    },
    onError: (_e, _v, ctx) => {
      qc.setQueryData(KEY, ctx?.prev)
    },
  })
}

export function useRemoveMeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.meals.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<Meal[]>(KEY)
      qc.setQueryData<Meal[]>(KEY, (old = []) => old.filter(m => m.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

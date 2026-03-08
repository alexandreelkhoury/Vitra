import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { MealTemplate } from '../types'
import { nanoid } from '../lib/nanoid'

const KEY = ['templates'] as const

export function useTemplates() {
  return useQuery({ queryKey: KEY, queryFn: api.templates.list, staleTime: 10 * 60_000 })
}

export function useAddTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.templates.create,
    onMutate: async (data) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<MealTemplate[]>(KEY)
      const temp: MealTemplate = { ...data, id: `temp_${nanoid()}` }
      qc.setQueryData<MealTemplate[]>(KEY, (old = []) => [temp, ...old])
      return { prev, tempId: temp.id }
    },
    onSuccess: (created, _v, ctx) => {
      qc.setQueryData<MealTemplate[]>(KEY, (old = []) => old.map(t => t.id === ctx?.tempId ? created : t))
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

export function useRemoveTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.templates.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<MealTemplate[]>(KEY)
      qc.setQueryData<MealTemplate[]>(KEY, (old = []) => old.filter(t => t.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { WeightEntry } from '../types'
import { nanoid } from '../lib/nanoid'

const KEY = ['weight'] as const

export function useWeight() {
  return useQuery({ queryKey: KEY, queryFn: api.weight.list, staleTime: 5 * 60_000 })
}

export function useAddWeight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.weight.create,
    onMutate: async (weight) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<WeightEntry[]>(KEY)
      const temp: WeightEntry = { id: `temp_${nanoid()}`, weight, timestamp: new Date().toISOString() }
      qc.setQueryData<WeightEntry[]>(KEY, (old = []) => [temp, ...old])
      return { prev, tempId: temp.id }
    },
    onSuccess: (created, _v, ctx) => {
      qc.setQueryData<WeightEntry[]>(KEY, (old = []) => old.map(w => w.id === ctx?.tempId ? created : w))
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

export function useRemoveWeight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.weight.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<WeightEntry[]>(KEY)
      qc.setQueryData<WeightEntry[]>(KEY, (old = []) => old.filter(w => w.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

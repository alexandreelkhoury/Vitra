import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { StepsEntry } from '../types'
import { nanoid } from '../lib/nanoid'

const KEY = ['steps'] as const

export function useSteps() {
  return useQuery({ queryKey: KEY, queryFn: api.steps.list, staleTime: 5 * 60_000 })
}

export function useLogSteps() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ date, steps }: { date: string; steps: number }) => api.steps.upsert(date, steps),
    onMutate: async ({ date, steps }) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<StepsEntry[]>(KEY)
      qc.setQueryData<StepsEntry[]>(KEY, (old = []) => {
        const exists = old.find(e => e.date === date)
        return exists
          ? old.map(e => e.date === date ? { ...e, steps } : e)
          : [{ id: `temp_${nanoid()}`, steps, date }, ...old]
      })
      return { prev }
    },
    onSuccess: (updated) => {
      qc.setQueryData<StepsEntry[]>(KEY, (old = []) =>
        old.map(e => e.date === updated.date ? updated : e)
      )
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

export function useRemoveSteps() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.steps.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<StepsEntry[]>(KEY)
      qc.setQueryData<StepsEntry[]>(KEY, (old = []) => old.filter(e => e.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

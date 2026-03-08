import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { DailyGoals } from '../types'

const KEY = ['goals'] as const

export function useGoals() {
  return useQuery({ queryKey: KEY, queryFn: api.goals.get, staleTime: 10 * 60_000 })
}

export function useUpdateGoals() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.goals.update,
    onMutate: async (data) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<DailyGoals>(KEY)
      qc.setQueryData<DailyGoals>(KEY, old => ({ ...old!, ...data }))
      return { prev }
    },
    onSuccess: (updated) => qc.setQueryData(KEY, updated),
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

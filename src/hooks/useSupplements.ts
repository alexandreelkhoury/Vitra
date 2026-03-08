import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { SupplementLog } from '../types'
import { nanoid } from '../lib/nanoid'

const KEY = ['supplements'] as const

export function useSupplements() {
  return useQuery({ queryKey: KEY, queryFn: api.supplements.list, staleTime: 5 * 60_000 })
}

export function useAddSupplement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.supplements.create,
    onMutate: async (data) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<SupplementLog[]>(KEY)
      const temp: SupplementLog = { ...data, id: `temp_${nanoid()}`, timestamp: new Date().toISOString() }
      qc.setQueryData<SupplementLog[]>(KEY, (old = []) => [temp, ...old])
      return { prev, tempId: temp.id }
    },
    onSuccess: (created, _v, ctx) => {
      qc.setQueryData<SupplementLog[]>(KEY, (old = []) => old.map(s => s.id === ctx?.tempId ? created : s))
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

export function useRemoveSupplement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.supplements.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<SupplementLog[]>(KEY)
      qc.setQueryData<SupplementLog[]>(KEY, (old = []) => old.filter(s => s.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { WaterLog } from '../types'
import { nanoid } from '../lib/nanoid'

const KEY = ['water'] as const

export function useWater() {
  return useQuery({ queryKey: KEY, queryFn: api.water.list, staleTime: 5 * 60_000 })
}

export function useAddWater() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.water.create,
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<WaterLog[]>(KEY)
      const temp: WaterLog = { id: `temp_${nanoid()}`, timestamp: new Date().toISOString() }
      qc.setQueryData<WaterLog[]>(KEY, (old = []) => [temp, ...old])
      return { prev, tempId: temp.id }
    },
    onSuccess: (created, _v, ctx) => {
      qc.setQueryData<WaterLog[]>(KEY, (old = []) => old.map(w => w.id === ctx?.tempId ? created : w))
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

export function useRemoveWater() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.water.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<WaterLog[]>(KEY)
      qc.setQueryData<WaterLog[]>(KEY, (old = []) => old.filter(w => w.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

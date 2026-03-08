import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { CigaretteLog } from '../types'
import { nanoid } from '../lib/nanoid'

const KEY = ['cigarettes'] as const

export function useCigarettes() {
  return useQuery({ queryKey: KEY, queryFn: api.cigarettes.list, staleTime: 5 * 60_000 })
}

export function useAddCigarette() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cigarettes.create,
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<CigaretteLog[]>(KEY)
      const temp: CigaretteLog = { id: `temp_${nanoid()}`, timestamp: new Date().toISOString() }
      qc.setQueryData<CigaretteLog[]>(KEY, (old = []) => [temp, ...old])
      return { prev, tempId: temp.id }
    },
    onSuccess: (created, _v, ctx) => {
      qc.setQueryData<CigaretteLog[]>(KEY, (old = []) => old.map(c => c.id === ctx?.tempId ? created : c))
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

export function useRemoveCigarette() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cigarettes.remove,
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<CigaretteLog[]>(KEY)
      qc.setQueryData<CigaretteLog[]>(KEY, (old = []) => old.filter(c => c.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { UserProfile } from '../types'

const KEY = ['profile'] as const

export function useProfile() {
  return useQuery({ queryKey: KEY, queryFn: api.profile.get, staleTime: 10 * 60_000 })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.profile.update,
    onMutate: async (data) => {
      await qc.cancelQueries({ queryKey: KEY })
      const prev = qc.getQueryData<UserProfile>(KEY)
      qc.setQueryData<UserProfile>(KEY, old => ({ ...old!, ...data }))
      return { prev }
    },
    onSuccess: (updated) => qc.setQueryData(KEY, updated),
    onError: (_e, _v, ctx) => qc.setQueryData(KEY, ctx?.prev),
  })
}

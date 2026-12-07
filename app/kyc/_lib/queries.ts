'use client'

import { useQuery } from '@tanstack/react-query'
import { Kyc } from './api'

export const kycQueryKeys = {
  all: ['kyc'] as const,
  submissions: (status: string) => ['kyc', status] as const,
  photos: (id: string) => ['kyc', 'photos', id] as const,
}

export function useKycSubmissions(status: string) {
  return useQuery({
    queryKey: kycQueryKeys.submissions(status),
    queryFn: async () => {
      const response = await Kyc.list(status)
      return Array.isArray(response.data) ? response.data : []
    },
  })
}

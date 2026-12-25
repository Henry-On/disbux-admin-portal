'use client'

import { useQuery } from '@tanstack/react-query'
import { Kyc, type KycListOptions } from './api'
import type { KycCounts, KycPagination, Submission } from './types'

export const kycQueryKeys = {
  all: ['kyc'] as const,
  submissions: (status: string, limit: number, offset: number) =>
    ['kyc', 'list', status, limit, offset] as const,
  photos: (id: string) => ['kyc', 'photos', id] as const,
}

export type KycSubmissionsResult = {
  items: Submission[]
  counts: KycCounts
  pagination: KycPagination
}

const EMPTY_COUNTS: KycCounts = { PENDING_REVIEW: 0, APPROVED: 0, REJECTED: 0, ALL: 0 }

export function useKycSubmissions(status: string, options: KycListOptions = {}) {
  const limit = options.limit ?? 50
  const offset = options.offset ?? 0
  return useQuery<KycSubmissionsResult>({
    queryKey: kycQueryKeys.submissions(status, limit, offset),
    queryFn: async () => {
      const response = await Kyc.list(status, { limit, offset })
      const items = Array.isArray(response.data) ? response.data : []
      return {
        items,
        counts: response.counts ?? EMPTY_COUNTS,
        pagination: response.pagination ?? {
          limit,
          offset,
          total: items.length,
          hasMore: false,
        },
      }
    },
  })
}

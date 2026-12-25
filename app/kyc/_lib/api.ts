import { apiRequest } from '@/services/api'
import type { KycCounts, KycPagination, Submission } from './types'

export type KycListOptions = {
  limit?: number
  offset?: number
}

export type KycListEnvelope = {
  counts?: KycCounts
  pagination?: KycPagination
}

export const Kyc = {
  list: (status = 'PENDING_REVIEW', { limit = 50, offset = 0 }: KycListOptions = {}) =>
    apiRequest<Submission[], KycListEnvelope>(
      `/kyc?status=${encodeURIComponent(status)}&limit=${encodeURIComponent(String(limit))}&offset=${encodeURIComponent(String(offset))}`,
    ),
  photo: (id: string, kind: 'selfie' | 'idPhoto') =>
    apiRequest<{ url?: string }>(`/kyc/${encodeURIComponent(id)}/photos/${kind}`),
  review: (id: string, decision: 'APPROVED' | 'REJECTED', reason = '') =>
    apiRequest(`/kyc/${encodeURIComponent(id)}/review`, {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ decision, reason }),
    }),
}

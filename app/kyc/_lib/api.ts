import { apiRequest } from '@/services/api'
import type { Submission } from './types'

export const Kyc = {
  list: (status = 'PENDING_REVIEW') =>
    apiRequest<Submission[]>(`/kyc?status=${encodeURIComponent(status)}`),
  photo: (id: string, kind: 'selfie' | 'idPhoto') =>
    apiRequest<{ url?: string }>(`/kyc/${encodeURIComponent(id)}/photos/${kind}`),
  review: (id: string, decision: 'APPROVED' | 'REJECTED', reason = '') =>
    apiRequest(`/kyc/${encodeURIComponent(id)}/review`, {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify({ decision, reason }),
    }),
}

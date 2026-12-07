import { apiRequest } from '@/services/api'
import type { Announcement } from './types'

export const Announcements = {
  publish: (data: { title: string; body: string }) =>
    apiRequest<Record<string, number>>('/announcements', {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify(data),
    }),
  list: () => apiRequest<Announcement[]>('/announcements'),
  update: (id: string, patch: Partial<Pick<Announcement, 'title' | 'body' | 'active'>>) =>
    apiRequest(`/announcements/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: JSON.stringify(patch),
    }),
  remove: (id: string) =>
    apiRequest(`/announcements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
    }),
}

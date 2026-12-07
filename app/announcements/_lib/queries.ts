'use client'

import { useQuery } from '@tanstack/react-query'
import { Announcements } from './api'

export const announcementQueryKeys = {
  list: ['announcements', 'list'] as const,
}

export function useAnnouncementHistory() {
  return useQuery({
    queryKey: announcementQueryKeys.list,
    queryFn: async () => {
      const response = await Announcements.list()
      return Array.isArray(response.data) ? response.data.slice(0, 20) : []
    },
  })
}

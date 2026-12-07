import { z } from 'zod'

export const MAX_BODY = 2000

export const announcementSchema = z.object({
  title: z.string().trim().min(3, 'Enter a title of at least 3 characters.').max(100),
  body: z.string().trim().min(3, 'Enter a message of at least 3 characters.').max(MAX_BODY),
})

export type AnnouncementFields = z.infer<typeof announcementSchema>

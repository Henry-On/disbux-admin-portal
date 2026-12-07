import { z } from 'zod'

export const rejectionSchema = z.object({
  reason: z.string().trim().min(5, 'Enter a rejection reason of at least 5 characters.').max(500),
})

export type RejectionFields = z.infer<typeof rejectionSchema>

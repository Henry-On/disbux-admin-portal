import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

export const verificationSchema = z.object({
  code: z.string().regex(/^[0-9]{6}$/, 'Enter the six-digit verification code.'),
})

export type LoginFields = z.infer<typeof loginSchema>
export type VerificationFields = z.infer<typeof verificationSchema>

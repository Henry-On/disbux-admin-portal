import type { KycUser } from './types'

export function dateTime(value: string) {
  return new Date(value).toLocaleString()
}

export function fullName(user: KycUser) {
  return (
    [user.firstName, user.otherNames, user.lastName].filter(Boolean).join(' ') ||
    user.username ||
    'Unnamed user'
  )
}

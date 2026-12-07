export function dateTime(value?: string) {
  return value ? new Date(value).toLocaleString() : '—'
}

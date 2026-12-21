const moneyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 2,
})

const compactMoneyFormatter = new Intl.NumberFormat('en-NG', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatMoney(value: number) {
  return moneyFormatter.format(value)
}

export function formatShortMoney(value: number) {
  return `₦${compactMoneyFormatter.format(value)}`
}

const countFormatter = new Intl.NumberFormat('en-NG')

export function formatCount(value: number) {
  return countFormatter.format(value)
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString()
}

export function transactionTypeLabel(value: string) {
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
}

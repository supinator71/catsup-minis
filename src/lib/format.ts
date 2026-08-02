const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
})

const compactCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function money(value: number): string {
  if (!Number.isFinite(value)) return '$0.00'
  return currency.format(value)
}

/** Compact form for the big dashboard numbers, so $128,400 doesn't overflow its tile. */
export function moneyCompact(value: number): string {
  if (!Number.isFinite(value)) return '$0'
  return Math.abs(value) >= 10000 ? compactCurrency.format(value) : currency.format(value)
}

export function signedMoney(value: number): string {
  const sign = value > 0 ? '+' : ''
  return sign + money(value)
}

export function signedMoneyCompact(value: number): string {
  const sign = value > 0 ? '+' : ''
  return sign + moneyCompact(value)
}

/** Parses a user-typed money string; tolerates "$1,200.50" and blanks. */
export function parseMoney(input: string): number {
  const cleaned = input.replace(/[^0-9.-]/g, '')
  const value = Number.parseFloat(cleaned)
  return Number.isFinite(value) ? value : 0
}

/** Renders an ISO date (yyyy-mm-dd) without dragging it through a timezone. */
export function shortDate(iso: string): string {
  if (!iso) return ''
  const [y, m, d] = iso.slice(0, 10).split('-')
  if (!y || !m || !d) return iso
  return `${Number(m)}/${Number(d)}/${y}`
}

export function today(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

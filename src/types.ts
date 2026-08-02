export type ItemStatus = 'owned' | 'listed' | 'sold'

export interface Item {
  id: string

  /** What it is */
  player: string
  year: string
  brand: string
  setName: string
  cardNumber: string
  variant: string
  sport: string
  category: string

  /** Condition */
  grader: string
  grade: string
  serial: string
  quantity: number

  /** Money — all figures are totals for the whole lot, not per-unit */
  cost: number
  purchaseDate: string
  purchasedFrom: string
  askingPrice: number
  soldPrice: number
  soldDate: string
  soldVia: string
  fees: number

  status: ItemStatus
  notes: string
  /** Data URL of a downscaled JPEG, or '' */
  photo: string

  createdAt: string
  updatedAt: string
}

export const STATUS_LABELS: Record<ItemStatus, string> = {
  owned: 'In collection',
  listed: 'Listed for sale',
  sold: 'Sold',
}

export const SPORTS = [
  'Baseball',
  'Basketball',
  'Football',
  'Hockey',
  'Soccer',
  'Racing',
  'Wrestling',
  'Pokémon',
  'Other',
]

export const CATEGORIES = [
  'Single card',
  'Lot',
  'Sealed product',
  'Memorabilia',
  'Autograph',
  'Other',
]

export const GRADERS = ['Raw', 'PSA', 'BGS', 'SGC', 'CGC', 'HGA', 'Other']

export const MARKETPLACES = [
  'eBay',
  'Whatnot',
  'COMC',
  'Facebook',
  'Instagram',
  'Card show',
  'Local shop',
  'Private sale',
  'Other',
]

export function emptyItem(): Item {
  const now = new Date().toISOString()
  return {
    id: newId(),
    player: '',
    year: '',
    brand: '',
    setName: '',
    cardNumber: '',
    variant: '',
    sport: '',
    category: 'Single card',
    grader: 'Raw',
    grade: '',
    serial: '',
    quantity: 1,
    cost: 0,
    purchaseDate: '',
    purchasedFrom: '',
    askingPrice: 0,
    soldPrice: 0,
    soldDate: '',
    soldVia: '',
    fees: 0,
    status: 'owned',
    notes: '',
    photo: '',
    createdAt: now,
    updatedAt: now,
  }
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `id-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

/** Human-readable one-line name, e.g. "2023 Topps Chrome Corbin Carroll #150 Refractor" */
export function itemTitle(item: Item): string {
  const parts = [item.year, item.brand, item.setName, item.player].filter(Boolean)
  const title = parts.join(' ').trim()
  const suffix = [item.cardNumber && `#${item.cardNumber}`, item.variant].filter(Boolean).join(' ')
  const full = [title, suffix].filter(Boolean).join(' ')
  return full || 'Untitled item'
}

/** e.g. "PSA 10" — empty for ungraded cards */
export function gradeLabel(item: Item): string {
  if (!item.grader || item.grader === 'Raw') return ''
  return [item.grader, item.grade].filter(Boolean).join(' ')
}

/** What a sale actually put in your pocket. */
export function netProceeds(item: Item): number {
  return item.soldPrice - item.fees
}

/** Realized profit on a sold item. Meaningless for unsold items. */
export function profit(item: Item): number {
  return netProceeds(item) - item.cost
}

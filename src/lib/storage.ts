import { emptyItem, type Item } from '../types'

const STORAGE_KEY = '3beagle.inventory.v1'
const THEME_KEY = '3beagle.theme.v1'

interface Snapshot {
  version: 1
  savedAt: string
  items: Item[]
}

/**
 * Fills in anything missing or mistyped on a stored/imported record. Everything the
 * app reads goes through here, so a hand-edited backup file can't crash the UI.
 */
export function normalizeItem(raw: unknown): Item {
  const base = emptyItem()
  if (!raw || typeof raw !== 'object') return base
  const input = raw as Record<string, unknown>

  const str = (key: keyof Item, fallback = '') => {
    const value = input[key]
    return typeof value === 'string' ? value : typeof value === 'number' ? String(value) : fallback
  }
  const num = (key: keyof Item, fallback = 0) => {
    const value = input[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string') {
      const parsed = Number.parseFloat(value.replace(/[^0-9.-]/g, ''))
      if (Number.isFinite(parsed)) return parsed
    }
    return fallback
  }

  const status = input.status
  return {
    ...base,
    id: str('id', base.id),
    player: str('player'),
    year: str('year'),
    brand: str('brand'),
    setName: str('setName'),
    cardNumber: str('cardNumber'),
    variant: str('variant'),
    sport: str('sport'),
    category: str('category', base.category),
    grader: str('grader', base.grader),
    grade: str('grade'),
    serial: str('serial'),
    quantity: Math.max(1, Math.round(num('quantity', 1))),
    cost: num('cost'),
    purchaseDate: str('purchaseDate'),
    purchasedFrom: str('purchasedFrom'),
    askingPrice: num('askingPrice'),
    soldPrice: num('soldPrice'),
    soldDate: str('soldDate'),
    soldVia: str('soldVia'),
    fees: num('fees'),
    status: status === 'owned' || status === 'listed' || status === 'sold' ? status : 'owned',
    notes: str('notes'),
    photo: str('photo'),
    createdAt: str('createdAt', base.createdAt),
    updatedAt: str('updatedAt', base.updatedAt),
  }
}

export function loadItems(): Item[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Partial<Snapshot>
    if (!Array.isArray(parsed?.items)) return []
    return parsed.items.map(normalizeItem)
  } catch {
    return []
  }
}

export class StorageFullError extends Error {
  constructor() {
    super(
      'Your browser ran out of space for this collection. Photos take up the most room — ' +
        'export a backup, then remove a few photos to keep saving.',
    )
    this.name = 'StorageFullError'
  }
}

export function saveItems(items: Item[]): void {
  const snapshot: Snapshot = { version: 1, savedAt: new Date().toISOString(), items }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  } catch (error) {
    if (isQuotaError(error)) throw new StorageFullError()
    throw error
  }
}

function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  )
}

export function loadTheme(): 'light' | 'dark' | null {
  const stored = localStorage.getItem(THEME_KEY)
  return stored === 'light' || stored === 'dark' ? stored : null
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* a theme preference isn't worth surfacing an error for */
  }
}

export function downloadFile(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function backupFilename(extension: string): string {
  const stamp = new Date().toISOString().slice(0, 10)
  return `3beagle-inventory-${stamp}.${extension}`
}

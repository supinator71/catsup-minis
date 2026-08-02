import { itemTitle, netProceeds, profit, type Item } from '../types'
import { normalizeItem } from './storage'

/**
 * Columns written on export and understood on import. `derived` columns are
 * calculated for the spreadsheet's benefit and ignored when reading a file back.
 */
const COLUMNS: Array<{ header: string; key: keyof Item | null; derived?: (item: Item) => string }> =
  [
    { header: 'Player', key: 'player' },
    { header: 'Year', key: 'year' },
    { header: 'Brand', key: 'brand' },
    { header: 'Set', key: 'setName' },
    { header: 'Card Number', key: 'cardNumber' },
    { header: 'Variant', key: 'variant' },
    { header: 'Sport', key: 'sport' },
    { header: 'Category', key: 'category' },
    { header: 'Grader', key: 'grader' },
    { header: 'Grade', key: 'grade' },
    { header: 'Serial', key: 'serial' },
    { header: 'Quantity', key: 'quantity' },
    { header: 'Status', key: 'status' },
    { header: 'Cost', key: 'cost' },
    { header: 'Purchase Date', key: 'purchaseDate' },
    { header: 'Purchased From', key: 'purchasedFrom' },
    { header: 'Asking Price', key: 'askingPrice' },
    { header: 'Sold Price', key: 'soldPrice' },
    { header: 'Fees', key: 'fees' },
    { header: 'Sold Date', key: 'soldDate' },
    { header: 'Sold Via', key: 'soldVia' },
    { header: 'Notes', key: 'notes' },
    { header: 'Title', key: null, derived: itemTitle },
    { header: 'Net Proceeds', key: null, derived: (i) => (i.status === 'sold' ? String(netProceeds(i)) : '') },
    { header: 'Profit', key: null, derived: (i) => (i.status === 'sold' ? String(profit(i)) : '') },
  ]

function escapeCell(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

export function toCsv(items: Item[]): string {
  const rows = [COLUMNS.map((c) => escapeCell(c.header)).join(',')]
  for (const item of items) {
    const cells = COLUMNS.map((column) => {
      if (column.derived) return escapeCell(column.derived(item))
      const value = column.key ? item[column.key] : ''
      return escapeCell(typeof value === 'number' ? String(value) : String(value ?? ''))
    })
    rows.push(cells.join(','))
  }
  // Leading BOM so Excel opens accented names and the ° in "Pokémon" correctly.
  return `﻿${rows.join('\r\n')}\r\n`
}

/** Splits CSV text into rows of cells, honouring quotes and embedded newlines. */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^﻿/, '')
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i]

    if (inQuotes) {
      if (char === '"') {
        if (clean[i + 1] === '"') {
          cell += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        cell += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(cell)
      cell = ''
    } else if (char === '\n' || char === '\r') {
      // Treat \r\n as a single break rather than an extra blank row.
      if (char === '\r' && clean[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else {
      cell += char
    }
  }

  if (cell !== '' || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }

  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

const HEADER_ALIASES: Record<string, keyof Item> = {
  player: 'player',
  name: 'player',
  playername: 'player',
  year: 'year',
  brand: 'brand',
  manufacturer: 'brand',
  set: 'setName',
  setname: 'setName',
  cardnumber: 'cardNumber',
  cardno: 'cardNumber',
  number: 'cardNumber',
  variant: 'variant',
  parallel: 'variant',
  sport: 'sport',
  category: 'category',
  grader: 'grader',
  grade: 'grade',
  serial: 'serial',
  serialnumber: 'serial',
  quantity: 'quantity',
  qty: 'quantity',
  status: 'status',
  cost: 'cost',
  costbasis: 'cost',
  pricepaid: 'cost',
  paid: 'cost',
  purchasedate: 'purchaseDate',
  datepurchased: 'purchaseDate',
  purchasedfrom: 'purchasedFrom',
  source: 'purchasedFrom',
  askingprice: 'askingPrice',
  asking: 'askingPrice',
  listprice: 'askingPrice',
  soldprice: 'soldPrice',
  soldfor: 'soldPrice',
  saleprice: 'soldPrice',
  fees: 'fees',
  solddate: 'soldDate',
  datesold: 'soldDate',
  soldvia: 'soldVia',
  platform: 'soldVia',
  notes: 'notes',
  comments: 'notes',
}

const STATUS_ALIASES: Record<string, Item['status']> = {
  owned: 'owned',
  own: 'owned',
  incollection: 'owned',
  collection: 'owned',
  have: 'owned',
  listed: 'listed',
  listedforsale: 'listed',
  forsale: 'listed',
  sold: 'sold',
}

function normalizeHeader(header: string): keyof Item | null {
  const key = header.toLowerCase().replace(/[^a-z]/g, '')
  return HEADER_ALIASES[key] ?? null
}

export interface ImportResult {
  items: Item[]
  /** Headers we didn't recognise, so the user can see what was dropped. */
  ignoredColumns: string[]
}

export function fromCsv(text: string): ImportResult {
  const rows = parseCsv(text)
  if (rows.length < 2) return { items: [], ignoredColumns: [] }

  const headers = rows[0]
  const mapping = headers.map(normalizeHeader)
  const ignoredColumns = headers.filter((header, i) => mapping[i] === null && header.trim() !== '')

  const items: Item[] = []
  for (const row of rows.slice(1)) {
    const draft: Record<string, string> = {}
    mapping.forEach((key, i) => {
      if (key) draft[key] = (row[i] ?? '').trim()
    })
    if (Object.values(draft).every((v) => v === '')) continue

    if (draft.status) {
      const alias = STATUS_ALIASES[draft.status.toLowerCase().replace(/[^a-z]/g, '')]
      if (alias) draft.status = alias
      else delete draft.status
    }
    if (draft.purchaseDate) draft.purchaseDate = normalizeDate(draft.purchaseDate)
    if (draft.soldDate) draft.soldDate = normalizeDate(draft.soldDate)

    // A row with a sale price but no status is obviously a sale.
    if (!draft.status && draft.soldPrice && Number.parseFloat(draft.soldPrice) > 0) {
      draft.status = 'sold'
    }

    items.push(normalizeItem(draft))
  }

  return { items, ignoredColumns }
}

/** Accepts 2024-03-01, 3/1/2024 and 3/1/24; anything else is left alone. */
function normalizeDate(input: string): string {
  const iso = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (iso) return `${iso[1]}-${pad(iso[2])}-${pad(iso[3])}`

  const slashed = input.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/)
  if (slashed) {
    const year = slashed[3].length === 2 ? `20${slashed[3]}` : slashed[3]
    return `${year}-${pad(slashed[1])}-${pad(slashed[2])}`
  }

  return ''
}

function pad(value: string): string {
  return value.padStart(2, '0')
}

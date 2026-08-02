import { netProceeds, profit, type Item } from '../types'

export interface Totals {
  /** Cards on hand, counting quantity — includes anything listed but not yet sold. */
  onHandCount: number
  /** What you paid for everything you still own. */
  investedCost: number
  /** Asking price where you've set one, cost basis where you haven't. */
  estimatedValue: number
  soldCount: number
  /** Money actually received on sales, after fees and shipping. */
  realizedRevenue: number
  realizedProfit: number
  /** Realized profit as a share of the cost basis of what sold. */
  returnRate: number | null
}

export function computeTotals(items: Item[]): Totals {
  const unsold = items.filter((item) => item.status !== 'sold')
  const sold = items.filter((item) => item.status === 'sold')

  const investedCost = sum(unsold, (item) => item.cost)
  const estimatedValue = sum(unsold, (item) => (item.askingPrice > 0 ? item.askingPrice : item.cost))
  const soldCostBasis = sum(sold, (item) => item.cost)
  const realizedProfit = sum(sold, profit)

  return {
    onHandCount: sum(unsold, (item) => item.quantity),
    investedCost,
    estimatedValue,
    soldCount: sum(sold, (item) => item.quantity),
    realizedRevenue: sum(sold, netProceeds),
    realizedProfit,
    returnRate: soldCostBasis > 0 ? realizedProfit / soldCostBasis : null,
  }
}

function sum(items: Item[], pick: (item: Item) => number): number {
  return items.reduce((total, item) => total + (Number.isFinite(pick(item)) ? pick(item) : 0), 0)
}

export type SortKey = 'recent' | 'title' | 'costHigh' | 'valueHigh' | 'profitHigh' | 'oldest'

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'recent', label: 'Recently added' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Name (A–Z)' },
  { value: 'costHigh', label: 'Cost (high to low)' },
  { value: 'valueHigh', label: 'Value (high to low)' },
  { value: 'profitHigh', label: 'Profit (high to low)' },
]

export function itemValue(item: Item): number {
  if (item.status === 'sold') return netProceeds(item)
  return item.askingPrice > 0 ? item.askingPrice : item.cost
}

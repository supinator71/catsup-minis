import { money, moneyCompact, signedMoneyCompact } from '../lib/format'
import type { Totals } from '../lib/stats'

interface Props {
  totals: Totals
}

export function StatBar({ totals }: Props) {
  const profitTone = totals.realizedProfit > 0 ? 'up' : totals.realizedProfit < 0 ? 'down' : 'flat'
  const returnLabel =
    totals.returnRate === null ? 'No sales yet' : `${(totals.returnRate * 100).toFixed(0)}% return`

  return (
    <section className="stat-bar" aria-label="Collection summary">
      <Tile
        label="Cards on hand"
        value={String(totals.onHandCount)}
        hint="Includes anything listed but not yet sold"
      />
      <Tile
        label="Invested"
        value={moneyCompact(totals.investedCost)}
        hint={`Paid for what you still own${
          totals.investedCost >= 10000 ? ` — ${money(totals.investedCost)}` : ''
        }`}
      />
      <Tile
        label="Estimated value"
        value={moneyCompact(totals.estimatedValue)}
        hint="Asking price where set, otherwise cost"
      />
      <Tile
        label="Sold"
        value={String(totals.soldCount)}
        hint={`${money(totals.realizedRevenue)} received after fees`}
      />
      <Tile
        label="Realized profit"
        value={signedMoneyCompact(totals.realizedProfit)}
        hint={returnLabel}
        tone={profitTone}
      />
    </section>
  )
}

interface TileProps {
  label: string
  value: string
  hint: string
  tone?: 'up' | 'down' | 'flat'
}

function Tile({ label, value, hint, tone = 'flat' }: TileProps) {
  return (
    <div className="tile">
      <span className="tile-label">{label}</span>
      <strong className={`tile-value tone-${tone}`}>{value}</strong>
      <span className="tile-hint">{hint}</span>
    </div>
  )
}

import { money, shortDate, signedMoney } from '../lib/format'
import { gradeLabel, itemTitle, profit, STATUS_LABELS, type Item } from '../types'

interface Props {
  item: Item
  onEdit: (item: Item) => void
  onDelete: (item: Item) => void
}

export function ItemCard({ item, onEdit, onDelete }: Props) {
  const grade = gradeLabel(item)
  const gain = profit(item)

  return (
    <article className="card">
      <div className="card-photo">
        {item.photo ? (
          <img src={item.photo} alt="" loading="lazy" />
        ) : (
          <div className="card-photo-empty" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="m4 16 4.5-4.5a1.5 1.5 0 0 1 2 0L15 16" />
              <circle cx="15" cy="8.5" r="1.5" />
            </svg>
          </div>
        )}
        <span className={`badge badge-${item.status}`}>{STATUS_LABELS[item.status]}</span>
      </div>

      <div className="card-body">
        <h3 className="card-title">{itemTitle(item)}</h3>

        <div className="chip-row">
          {grade && <span className="chip chip-grade">{grade}</span>}
          {item.serial && <span className="chip">/{item.serial.replace(/^\//, '')}</span>}
          {item.sport && <span className="chip">{item.sport}</span>}
          {item.quantity > 1 && <span className="chip">×{item.quantity}</span>}
        </div>

        <dl className="card-figures">
          <div>
            <dt>Cost</dt>
            <dd>{money(item.cost)}</dd>
          </div>
          {item.status === 'sold' ? (
            <>
              <div>
                <dt>Sold</dt>
                <dd>{money(item.soldPrice)}</dd>
              </div>
              <div>
                <dt>Profit</dt>
                <dd className={gain > 0 ? 'tone-up' : gain < 0 ? 'tone-down' : ''}>{signedMoney(gain)}</dd>
              </div>
            </>
          ) : (
            <div>
              <dt>Asking</dt>
              <dd>{item.askingPrice > 0 ? money(item.askingPrice) : '—'}</dd>
            </div>
          )}
        </dl>

        {(item.purchasedFrom || item.purchaseDate || item.soldVia || item.soldDate) && (
          <p className="card-meta">
            {item.status === 'sold'
              ? [item.soldVia, shortDate(item.soldDate)].filter(Boolean).join(' · ')
              : [item.purchasedFrom, shortDate(item.purchaseDate)].filter(Boolean).join(' · ')}
          </p>
        )}

        {item.notes && <p className="card-notes">{item.notes}</p>}
      </div>

      <div className="card-actions">
        <button type="button" className="btn btn-quiet" onClick={() => onEdit(item)}>
          Edit
        </button>
        <button
          type="button"
          className="btn btn-quiet btn-danger"
          onClick={() => onDelete(item)}
          aria-label={`Delete ${itemTitle(item)}`}
        >
          Delete
        </button>
      </div>
    </article>
  )
}

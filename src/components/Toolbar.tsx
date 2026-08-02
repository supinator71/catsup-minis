import { SORT_OPTIONS, type SortKey } from '../lib/stats'
import { STATUS_LABELS, type ItemStatus } from '../types'

export interface Filters {
  query: string
  status: ItemStatus | 'all'
  sport: string
  sort: SortKey
}

interface Props {
  filters: Filters
  sports: string[]
  resultCount: number
  totalCount: number
  onChange: (filters: Filters) => void
}

export function Toolbar({ filters, sports, resultCount, totalCount, onChange }: Props) {
  const update = (patch: Partial<Filters>) => onChange({ ...filters, ...patch })
  const isFiltered = filters.query !== '' || filters.status !== 'all' || filters.sport !== 'all'

  return (
    <div className="toolbar">
      <div className="search">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={filters.query}
          onChange={(e) => update({ query: e.target.value })}
          placeholder="Search player, set, notes…"
          aria-label="Search inventory"
        />
      </div>

      {/* aria-label rather than a wrapping <label>, which would fold the selected
          option into each control's accessible name. */}
      <div className="select">
        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => update({ status: e.target.value as Filters['status'] })}
        >
          <option value="all">All statuses</option>
          {(Object.keys(STATUS_LABELS) as ItemStatus[]).map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="select">
        <select
          aria-label="Filter by sport"
          value={filters.sport}
          onChange={(e) => update({ sport: e.target.value })}
        >
          <option value="all">All sports</option>
          {sports.map((sport) => (
            <option key={sport} value={sport}>
              {sport}
            </option>
          ))}
        </select>
      </div>

      <div className="select">
        <select
          aria-label="Sort by"
          value={filters.sort}
          onChange={(e) => update({ sort: e.target.value as SortKey })}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <p className="result-count" role="status">
        {isFiltered ? `${resultCount} of ${totalCount}` : `${totalCount} item${totalCount === 1 ? '' : 's'}`}
        {isFiltered && (
          <button
            type="button"
            className="link-button"
            onClick={() => update({ query: '', status: 'all', sport: 'all' })}
          >
            Clear
          </button>
        )}
      </p>
    </div>
  )
}

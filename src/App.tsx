import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfirmDialog } from './components/ConfirmDialog'
import { ItemCard } from './components/ItemCard'
import { ItemForm } from './components/ItemForm'
import { StatBar } from './components/StatBar'
import { Toolbar, type Filters } from './components/Toolbar'
import { fromCsv, toCsv } from './lib/csv'
import { readTextFile } from './lib/image'
import { computeTotals, itemValue } from './lib/stats'
import {
  backupFilename,
  downloadFile,
  loadItems,
  loadTheme,
  normalizeItem,
  saveItems,
  saveTheme,
} from './lib/storage'
import { emptyItem, itemTitle, newId, profit, type Item } from './types'

type Pending =
  | { kind: 'delete'; item: Item }
  | { kind: 'restore'; items: Item[]; filename: string }
  | null

const DEFAULT_FILTERS: Filters = { query: '', status: 'all', sport: 'all', sort: 'recent' }

export default function App() {
  const [items, setItems] = useState<Item[]>(() => loadItems())
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [editing, setEditing] = useState<Item | null>(null)
  const [pending, setPending] = useState<Pending>(null)
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'error' } | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>(
    () => loadTheme() ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )

  const csvInputRef = useRef<HTMLInputElement>(null)
  const jsonInputRef = useRef<HTMLInputElement>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  useEffect(() => {
    // Nothing has changed on the very first pass, so don't rewrite storage for it.
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    try {
      saveItems(items)
    } catch (error) {
      setToast({
        text: error instanceof Error ? error.message : 'Could not save your changes.',
        tone: 'error',
      })
    }
  }, [items])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.tone === 'error' ? 9000 : 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const sports = useMemo(
    () => [...new Set(items.map((item) => item.sport).filter(Boolean))].sort(),
    [items],
  )

  const visible = useMemo(() => {
    const query = filters.query.trim().toLowerCase()
    const matches = items.filter((item) => {
      if (filters.status !== 'all' && item.status !== filters.status) return false
      if (filters.sport !== 'all' && item.sport !== filters.sport) return false
      if (!query) return true
      const haystack = [
        itemTitle(item),
        item.player,
        item.brand,
        item.setName,
        item.variant,
        item.sport,
        item.grader,
        item.grade,
        item.notes,
        item.purchasedFrom,
        item.soldVia,
      ]
        .join(' ')
        .toLowerCase()
      return query.split(/\s+/).every((word) => haystack.includes(word))
    })

    return matches.sort((a, b) => {
      switch (filters.sort) {
        case 'title':
          return itemTitle(a).localeCompare(itemTitle(b))
        case 'costHigh':
          return b.cost - a.cost
        case 'valueHigh':
          return itemValue(b) - itemValue(a)
        case 'profitHigh':
          return profit(b) - profit(a)
        case 'oldest':
          return a.createdAt.localeCompare(b.createdAt)
        default:
          return b.createdAt.localeCompare(a.createdAt)
      }
    })
  }, [items, filters])

  const totals = useMemo(() => computeTotals(items), [items])

  const saveItem = (item: Item) => {
    setItems((previous) => {
      const index = previous.findIndex((existing) => existing.id === item.id)
      if (index === -1) return [item, ...previous]
      const next = [...previous]
      next[index] = item
      return next
    })
    setEditing(null)
  }

  const confirmPending = () => {
    if (!pending) return
    if (pending.kind === 'delete') {
      setItems((previous) => previous.filter((item) => item.id !== pending.item.id))
      setToast({ text: `Deleted ${itemTitle(pending.item)}.`, tone: 'info' })
    } else {
      setItems(pending.items)
      setToast({
        text: `Restored ${pending.items.length} items from ${pending.filename}.`,
        tone: 'info',
      })
    }
    setPending(null)
  }

  const importCsv = async (file: File | undefined) => {
    if (!file) return
    try {
      const { items: imported, ignoredColumns } = fromCsv(await readTextFile(file))
      if (imported.length === 0) {
        setToast({ text: 'No rows found in that file.', tone: 'error' })
        return
      }
      // Imported rows get fresh ids so a re-import can never overwrite existing items.
      setItems((previous) => [...imported.map((item) => ({ ...item, id: newId() })), ...previous])
      const skipped = ignoredColumns.length
        ? ` Ignored ${ignoredColumns.length} unrecognized column(s).`
        : ''
      setToast({ text: `Added ${imported.length} items from ${file.name}.${skipped}`, tone: 'info' })
    } catch (error) {
      setToast({ text: error instanceof Error ? error.message : 'Import failed.', tone: 'error' })
    }
  }

  const importJson = async (file: File | undefined) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await readTextFile(file)) as { items?: unknown }
      const list = Array.isArray(parsed?.items) ? parsed.items : Array.isArray(parsed) ? parsed : null
      if (!list) throw new Error('That file is not a 3Beagle backup.')
      setPending({ kind: 'restore', items: list.map(normalizeItem), filename: file.name })
    } catch (error) {
      setToast({ text: error instanceof Error ? error.message : 'Restore failed.', tone: 'error' })
    }
  }

  const exportCsv = () => downloadFile(backupFilename('csv'), toCsv(items), 'text/csv')

  const exportBackup = () =>
    downloadFile(
      backupFilename('json'),
      JSON.stringify({ version: 1, savedAt: new Date().toISOString(), items }, null, 2),
      'application/json',
    )

  return (
    <div className="app">
      <header className="masthead">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            3B
          </span>
          <span className="brand-text">
            <strong>3Beagle LLC</strong>
            <span>Sports cards &amp; collectibles inventory</span>
          </span>
        </div>

        <div className="masthead-actions">
          <button
            type="button"
            className="btn btn-quiet btn-icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>

          <div className="menu">
            <button type="button" className="btn btn-quiet" popoverTarget="data-menu">
              Data
            </button>
            <div id="data-menu" popover="auto" className="menu-panel">
              <button type="button" onClick={exportCsv}>
                Export spreadsheet (CSV)
              </button>
              <button type="button" onClick={() => csvInputRef.current?.click()}>
                Import from CSV…
              </button>
              <hr />
              <button type="button" onClick={exportBackup}>
                Download full backup
              </button>
              <button type="button" onClick={() => jsonInputRef.current?.click()}>
                Restore from backup…
              </button>
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={() => setEditing(emptyItem())}>
            Add item
          </button>
        </div>
      </header>

      <main>
        <StatBar totals={totals} />
        <Toolbar
          filters={filters}
          sports={sports}
          resultCount={visible.length}
          totalCount={items.length}
          onChange={setFilters}
        />

        {items.length === 0 ? (
          <EmptyState
            onAdd={() => setEditing(emptyItem())}
            onImport={() => csvInputRef.current?.click()}
          />
        ) : visible.length === 0 ? (
          <p className="empty-note">Nothing matches those filters.</p>
        ) : (
          <div className="card-grid">
            {visible.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onEdit={setEditing}
                onDelete={(target) => setPending({ kind: 'delete', item: target })}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footnote">
        Everything is stored in this browser only — nothing is uploaded anywhere. Download a backup
        before clearing your browser data or moving to another device.
      </footer>

      <input
        ref={csvInputRef}
        type="file"
        accept=".csv,text/csv"
        hidden
        onChange={(e) => {
          void importCsv(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          void importJson(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {editing && (
        <ItemForm key={editing.id} item={editing} onSave={saveItem} onCancel={() => setEditing(null)} />
      )}

      {pending && (
        <ConfirmDialog
          title={pending.kind === 'delete' ? 'Delete this item?' : 'Replace your collection?'}
          body={
            pending.kind === 'delete'
              ? `${itemTitle(pending.item)} will be removed. This can't be undone.`
              : `Restoring ${pending.filename} replaces all ${items.length} items currently in the app with ${pending.items.length} from the backup.`
          }
          confirmLabel={pending.kind === 'delete' ? 'Delete' : 'Replace everything'}
          destructive
          onConfirm={confirmPending}
          onCancel={() => setPending(null)}
        />
      )}

      {toast && (
        <div className={`toast toast-${toast.tone}`} role="status">
          {toast.text}
        </div>
      )}
    </div>
  )
}

function EmptyState({ onAdd, onImport }: { onAdd: () => void; onImport: () => void }) {
  return (
    <div className="empty-state">
      <h2>Your inventory is empty</h2>
      <p>
        Add your first card to start tracking what you paid, what you're asking, and what you've made
        on sales.
      </p>
      <div className="empty-actions">
        <button type="button" className="btn btn-primary" onClick={onAdd}>
          Add your first item
        </button>
        <button type="button" className="btn btn-quiet" onClick={onImport}>
          Import a spreadsheet
        </button>
      </div>
    </div>
  )
}

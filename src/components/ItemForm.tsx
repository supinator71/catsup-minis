import { cloneElement, useEffect, useId, useRef, useState } from 'react'
import { parseMoney, today } from '../lib/format'
import { fileToThumbnail } from '../lib/image'
import {
  CATEGORIES,
  GRADERS,
  MARKETPLACES,
  SPORTS,
  STATUS_LABELS,
  type Item,
  type ItemStatus,
} from '../types'

interface Props {
  item: Item
  onSave: (item: Item) => void
  onCancel: () => void
}

/** Numeric fields are held as strings so a half-typed "12." doesn't fight the user. */
type Draft = Omit<Item, 'quantity' | 'cost' | 'askingPrice' | 'soldPrice' | 'fees'> & {
  quantity: string
  cost: string
  askingPrice: string
  soldPrice: string
  fees: string
}

function toDraft(item: Item): Draft {
  const show = (value: number) => (value ? String(value) : '')
  return {
    ...item,
    quantity: String(item.quantity || 1),
    cost: show(item.cost),
    askingPrice: show(item.askingPrice),
    soldPrice: show(item.soldPrice),
    fees: show(item.fees),
  }
}

function toItem(draft: Draft): Item {
  return {
    ...draft,
    quantity: Math.max(1, Math.round(parseMoney(draft.quantity) || 1)),
    cost: parseMoney(draft.cost),
    askingPrice: parseMoney(draft.askingPrice),
    soldPrice: parseMoney(draft.soldPrice),
    fees: parseMoney(draft.fees),
    updatedAt: new Date().toISOString(),
  }
}

export function ItemForm({ item, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(item))
  const [photoError, setPhotoError] = useState('')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((previous) => ({ ...previous, [key]: value }))

  const changeStatus = (status: ItemStatus) => {
    setDraft((previous) => ({
      ...previous,
      status,
      // Stamp the sale date the first time something is marked sold.
      soldDate: status === 'sold' && !previous.soldDate ? today() : previous.soldDate,
    }))
  }

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return
    setPhotoError('')
    try {
      set('photo', await fileToThumbnail(file))
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Could not add that photo.')
    }
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    onSave(toItem(draft))
  }

  return (
    <dialog ref={dialogRef} className="sheet" onCancel={onCancel} onClose={onCancel}>
      <form className="sheet-form" onSubmit={submit}>
        <header className="sheet-head">
          <h2>{item.player || item.setName ? 'Edit item' : 'Add an item'}</h2>
          <button type="button" className="btn btn-quiet" onClick={onCancel} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="sheet-body">
          <fieldset className="field-group">
            <legend>What is it?</legend>
            <div className="grid">
              <Field label="Player or subject" wide>
                <input
                  value={draft.player}
                  onChange={(e) => set('player', e.target.value)}
                  placeholder="Corbin Carroll"
                  autoFocus
                />
              </Field>
              <Field label="Year">
                <input
                  value={draft.year}
                  onChange={(e) => set('year', e.target.value)}
                  placeholder="2023"
                  inputMode="numeric"
                />
              </Field>
              <Field label="Brand">
                <input
                  value={draft.brand}
                  onChange={(e) => set('brand', e.target.value)}
                  placeholder="Topps"
                />
              </Field>
              <Field label="Set">
                <input
                  value={draft.setName}
                  onChange={(e) => set('setName', e.target.value)}
                  placeholder="Chrome"
                />
              </Field>
              <Field label="Card number">
                <input
                  value={draft.cardNumber}
                  onChange={(e) => set('cardNumber', e.target.value)}
                  placeholder="150"
                />
              </Field>
              <Field label="Variant or parallel">
                <input
                  value={draft.variant}
                  onChange={(e) => set('variant', e.target.value)}
                  placeholder="Gold Refractor"
                />
              </Field>
              <Field label="Sport">
                <input
                  list="sports-list"
                  value={draft.sport}
                  onChange={(e) => set('sport', e.target.value)}
                />
              </Field>
              <Field label="Category">
                <select value={draft.category} onChange={(e) => set('category', e.target.value)}>
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </Field>
            </div>
          </fieldset>

          <fieldset className="field-group">
            <legend>Condition</legend>
            <div className="grid">
              <Field label="Grader">
                <select value={draft.grader} onChange={(e) => set('grader', e.target.value)}>
                  {GRADERS.map((grader) => (
                    <option key={grader}>{grader}</option>
                  ))}
                </select>
              </Field>
              <Field label="Grade">
                <input
                  value={draft.grade}
                  onChange={(e) => set('grade', e.target.value)}
                  placeholder="10"
                  disabled={draft.grader === 'Raw'}
                />
              </Field>
              <Field label="Serial numbering">
                <input
                  value={draft.serial}
                  onChange={(e) => set('serial', e.target.value)}
                  placeholder="25 (for /25)"
                />
              </Field>
              <Field label="Quantity">
                <input
                  value={draft.quantity}
                  onChange={(e) => set('quantity', e.target.value)}
                  inputMode="numeric"
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="field-group">
            <legend>Status</legend>
            <div className="status-picker">
              {(Object.keys(STATUS_LABELS) as ItemStatus[]).map((status) => (
                <label key={status} className={`status-option ${draft.status === status ? 'is-active' : ''}`}>
                  <input
                    type="radio"
                    name="status"
                    value={status}
                    checked={draft.status === status}
                    onChange={() => changeStatus(status)}
                  />
                  {STATUS_LABELS[status]}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="field-group">
            <legend>What you paid</legend>
            <div className="grid">
              <Field label="Cost" hint="Total paid for this lot">
                <input
                  value={draft.cost}
                  onChange={(e) => set('cost', e.target.value)}
                  placeholder="0.00"
                  inputMode="decimal"
                />
              </Field>
              <Field label="Purchase date">
                <input
                  type="date"
                  value={draft.purchaseDate}
                  onChange={(e) => set('purchaseDate', e.target.value)}
                />
              </Field>
              <Field label="Purchased from">
                <input
                  list="market-list"
                  value={draft.purchasedFrom}
                  onChange={(e) => set('purchasedFrom', e.target.value)}
                />
              </Field>
              <Field label="Asking price" hint="What you'd sell it for">
                <input
                  value={draft.askingPrice}
                  onChange={(e) => set('askingPrice', e.target.value)}
                  placeholder="0.00"
                  inputMode="decimal"
                />
              </Field>
            </div>
          </fieldset>

          {draft.status === 'sold' && (
            <fieldset className="field-group">
              <legend>The sale</legend>
              <div className="grid">
                <Field label="Sold for">
                  <input
                    value={draft.soldPrice}
                    onChange={(e) => set('soldPrice', e.target.value)}
                    placeholder="0.00"
                    inputMode="decimal"
                  />
                </Field>
                <Field label="Fees and shipping" hint="Subtracted from your profit">
                  <input
                    value={draft.fees}
                    onChange={(e) => set('fees', e.target.value)}
                    placeholder="0.00"
                    inputMode="decimal"
                  />
                </Field>
                <Field label="Sold date">
                  <input
                    type="date"
                    value={draft.soldDate}
                    onChange={(e) => set('soldDate', e.target.value)}
                  />
                </Field>
                <Field label="Sold via">
                  <input
                    list="market-list"
                    value={draft.soldVia}
                    onChange={(e) => set('soldVia', e.target.value)}
                  />
                </Field>
              </div>
            </fieldset>
          )}

          <datalist id="sports-list">
            {SPORTS.map((sport) => (
              <option key={sport} value={sport} />
            ))}
          </datalist>
          <datalist id="market-list">
            {MARKETPLACES.map((place) => (
              <option key={place} value={place} />
            ))}
          </datalist>

          <fieldset className="field-group">
            <legend>Photo and notes</legend>
            <div className="photo-row">
              {draft.photo ? (
                <img className="photo-preview" src={draft.photo} alt="Item preview" />
              ) : (
                <div className="photo-preview photo-preview-empty">No photo</div>
              )}
              <div className="photo-controls">
                {/* A button rather than a <label> wrapping the input, so the control
                    stays reachable by keyboard while the file input stays hidden. */}
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => photoInputRef.current?.click()}
                >
                  {draft.photo ? 'Replace photo' : 'Add photo'}
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    void handlePhoto(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
                {draft.photo && (
                  <button type="button" className="btn btn-quiet btn-danger" onClick={() => set('photo', '')}>
                    Remove
                  </button>
                )}
                <p className="hint">Photos are shrunk before saving to keep the file small.</p>
                {photoError && <p className="error">{photoError}</p>}
              </div>
            </div>

            <Field label="Notes" wide>
              <textarea
                rows={3}
                value={draft.notes}
                onChange={(e) => set('notes', e.target.value)}
                placeholder="Centering is off-center left to right, otherwise clean."
              />
            </Field>
          </fieldset>
        </div>

        <footer className="sheet-foot">
          <button type="button" className="btn btn-quiet" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save item
          </button>
        </footer>
      </form>
    </dialog>
  )
}

interface FieldProps {
  label: string
  hint?: string
  wide?: boolean
  children: React.ReactElement<{ id?: string; 'aria-describedby'?: string }>
}

/**
 * Wraps a single control with a label and optional hint. The label is associated by
 * `for`/`id` rather than by nesting: a `<label>` wrapped around a `<select>` folds the
 * selected option into the control's accessible name ("Grader Raw"), which is wrong.
 */
function Field({ label, hint, wide, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined

  return (
    <div className={`field ${wide ? 'field-wide' : ''}`}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {cloneElement(children, { id, 'aria-describedby': hintId })}
      {hint && (
        <span className="hint" id={hintId}>
          {hint}
        </span>
      )}
    </div>
  )
}

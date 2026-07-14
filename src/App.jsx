import { useEffect, useMemo, useRef, useState } from 'react'
import { allItems, categories } from './data.js'

const STORAGE_KEY = 'merrycreek-xing-detective-notes-v1'

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'check') return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>
  if (name === 'cross') return <svg {...common}><path d="M6 6l12 12M18 6 6 18" /></svg>
  if (name === 'note') return <svg {...common}><path d="M5 5h14v11H9l-4 4V5Z" /></svg>
  if (name === 'reset') return <svg {...common}><path d="M4.5 8A8 8 0 1 1 4 15" /><path d="M4 4v4h4" /></svg>
  if (name === 'person') return <svg {...common}><circle cx="12" cy="8" r="3" /><path d="M6 19c.5-4 2.5-6 6-6s5.5 2 6 6" /></svg>
  if (name === 'weapon') return <svg {...common}><path d="m4 20 7-7M9 15l-2-2 7-7 4-2-2 4-7 7Z" /></svg>
  if (name === 'house') return <svg {...common}><path d="m4 11 8-7 8 7v9H4v-9Z" /><path d="M9 20v-6h6v6" /></svg>
  return null
}

function loadSheet() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

function StatusButton({ type, active, onClick, itemName }) {
  const label = type === 'crossed' ? 'Cross off' : 'Check'
  const icon = type === 'crossed' ? 'cross' : 'check'
  return (
    <button
      className={`mark-button ${type} ${active ? 'active' : ''}`}
      type="button"
      aria-pressed={active}
      aria-label={`${label} ${itemName}`}
      onClick={onClick}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  )
}

function ScoreRow({ item, entry, selected, onStatus, onNote }) {
  const status = entry?.status || 'neutral'
  const hasNote = Boolean(entry?.note?.trim())
  return (
    <li className={`score-row ${status !== 'neutral' ? `is-${status}` : ''} ${selected ? 'is-selected' : ''}`}>
      <div className="item-name-wrap">
        <span className="state-mark" aria-hidden="true">{status === 'checked' ? '✓' : status === 'crossed' ? '×' : ''}</span>
        <span className="item-name">{item.name}</span>
      </div>
      <div className="row-actions">
        <StatusButton type="crossed" active={status === 'crossed'} itemName={item.name} onClick={() => onStatus(item.id, 'crossed')} />
        <StatusButton type="checked" active={status === 'checked'} itemName={item.name} onClick={() => onStatus(item.id, 'checked')} />
        <button
          className={`note-button ${hasNote ? 'has-note' : ''} ${selected ? 'active' : ''}`}
          type="button"
          aria-label={`${hasNote ? 'Edit' : 'Add'} note for ${item.name}`}
          aria-expanded={selected}
          onClick={() => onNote(item.id)}
        >
          <Icon name="note" />
          <span>Note</span>
          {hasNote && <i aria-label="Note saved" />}
        </button>
      </div>
    </li>
  )
}

function Category({ category, sheet, selectedId, onStatus, onNote }) {
  return (
    <section className="category" aria-labelledby={`${category.id}-title`}>
      <div className="category-heading">
        <Icon name={category.icon} size={20} />
        <h2 id={`${category.id}-title`}>{category.label}</h2>
        <span>{category.items.length}</span>
      </div>
      <ul>
        {category.items.map((name) => {
          const item = { id: `${category.id}:${name}`, name }
          return <ScoreRow key={item.id} item={item} entry={sheet[item.id]} selected={selectedId === item.id} onStatus={onStatus} onNote={onNote} />
        })}
      </ul>
    </section>
  )
}

function NotePanel({ item, note, onChange, onClose }) {
  const textareaRef = useRef(null)
  useEffect(() => { textareaRef.current?.focus() }, [item.id])
  return (
    <aside className="note-panel" aria-label={`Note for ${item.name}`}>
      <div className="note-panel-head">
        <div>
          <span>Field note</span>
          <h2>{item.name}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close note"><Icon name="cross" size={20} /></button>
      </div>
      <label htmlFor="field-note">What did you notice?</label>
      <textarea
        ref={textareaRef}
        id="field-note"
        value={note}
        onChange={(event) => onChange(item.id, event.target.value)}
        placeholder="Add a hunch, alibi, or detail…"
      />
      <p><span className="autosave-dot" />Saved automatically on this device</p>
    </aside>
  )
}

function Summary({ sheet }) {
  const counts = useMemo(() => {
    const values = Object.values(sheet)
    return {
      checked: values.filter((entry) => entry.status === 'checked').length,
      crossed: values.filter((entry) => entry.status === 'crossed').length,
    }
  }, [sheet])
  const resolved = counts.checked + counts.crossed
  return (
    <section className="summary" aria-label="Scoresheet progress">
      <div><strong>{allItems.length - resolved}</strong><span>Remaining</span></div>
      <div className="summary-rule" />
      <div><strong className="green">{counts.checked}</strong><span>Checked</span></div>
      <div><strong className="red">{counts.crossed}</strong><span>Crossed off</span></div>
    </section>
  )
}

export default function App() {
  const [sheet, setSheet] = useState(loadSheet)
  const [selectedId, setSelectedId] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet)) }, [sheet])

  const selectedItem = allItems.find((item) => item.id === selectedId)

  function updateStatus(id, status) {
    setSheet((current) => ({
      ...current,
      [id]: { ...current[id], status: current[id]?.status === status ? 'neutral' : status },
    }))
  }

  function updateNote(id, note) {
    setSheet((current) => ({ ...current, [id]: { ...current[id], note } }))
  }

  function resetSheet() {
    setSheet({})
    setSelectedId(null)
    setConfirmReset(false)
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true"><span /><svg viewBox="0 0 64 30"><path d="M2 20c8-10 15-10 23 0s15 10 23 0 10-7 14-2" /><path d="M2 25c8-6 15-6 23 0s15 6 23 0 10-4 14-1" /><path d="M32 3v11M26 9l6-6 6 6" /></svg></div>
        <div className="title-block">
          <h1>Merrycreek Xing Edition</h1>
          <p>Detective clue scoresheet</p>
        </div>
        <button className="reset-button" type="button" aria-label="Reset sheet" onClick={() => setConfirmReset(true)}><Icon name="reset" /><span>Reset sheet</span></button>
      </header>

      <div className="workspace">
        <div className="score-sheet">
          {categories.map((category) => <Category key={category.id} category={category} sheet={sheet} selectedId={selectedId} onStatus={updateStatus} onNote={(id) => setSelectedId(selectedId === id ? null : id)} />)}
        </div>
        <div className="side-rail">
          <Summary sheet={sheet} />
          {selectedItem ? <NotePanel item={selectedItem} note={sheet[selectedId]?.note || ''} onChange={updateNote} onClose={() => setSelectedId(null)} /> : (
            <aside className="empty-note">
              <Icon name="note" size={24} />
              <h2>Keep a field note</h2>
              <p>Select “Note” beside any clue to record an alibi, hunch, or useful detail.</p>
            </aside>
          )}
        </div>
      </div>

      <footer><span>Private to this browser</span><span>21 classic clues · 3 ways to mark each</span></footer>

      {confirmReset && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setConfirmReset(false)}>
          <section className="reset-dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-title">
            <h2 id="reset-title">Clear every clue?</h2>
            <p>This removes all checks, cross-offs, and notes from this device.</p>
            <div><button type="button" onClick={() => setConfirmReset(false)}>Keep sheet</button><button className="danger" type="button" onClick={resetSheet}>Clear sheet</button></div>
          </section>
        </div>
      )}
    </main>
  )
}

import { useEffect, useRef, useState } from 'react'

// ⌘K / Ctrl+K menu: type to filter, arrows to move, Enter to run.
export default function CommandPalette({ open, onClose, actions }) {
  const [query, setQuery] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setSel(0)
    const t = setTimeout(() => inputRef.current?.focus(), 20)
    return () => clearTimeout(t)
  }, [open])

  const q = query.trim().toLowerCase()
  const list = actions.filter((a) => `${a.label} ${a.group}`.toLowerCase().includes(q))

  useEffect(() => {
    listRef.current?.querySelector('.is-sel')?.scrollIntoView({ block: 'nearest' })
  }, [sel])

  if (!open) return null

  const run = (a) => {
    onClose()
    setTimeout(a.run, 10)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSel((s) => (s + 1) % Math.max(1, list.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSel((s) => (s - 1 + list.length) % Math.max(1, list.length))
    } else if (e.key === 'Enter' && list[sel]) {
      run(list[sel])
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  let lastGroup = null
  return (
    <div className="palette-backdrop" onMouseDown={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-label="Command menu"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="palette-search">
          <span className="mono accent">›</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSel(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a section, open a link, change colour…"
            aria-label="Search commands"
          />
          <kbd>esc</kbd>
        </div>
        <ul ref={listRef} className="palette-list">
          {list.length === 0 && <li className="palette-empty mono">No match for “{query}”</li>}
          {list.map((a, i) => {
            const head = a.group !== lastGroup ? a.group : null
            lastGroup = a.group
            return (
              <li key={a.label}>
                {head && <div className="palette-group mono">{head}</div>}
                <button
                  className={`palette-item ${i === sel ? 'is-sel' : ''}`}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => run(a)}
                >
                  <span className="palette-icon" aria-hidden>
                    {a.icon}
                  </span>
                  <span>{a.label}</span>
                  {a.hint && <span className="mono dim palette-hint">{a.hint}</span>}
                </button>
              </li>
            )
          })}
        </ul>
        <div className="palette-foot mono">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> run
          </span>
        </div>
      </div>
    </div>
  )
}

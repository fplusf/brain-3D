import { useState } from 'react'
import { useStore } from '../store'
import { useNotes, describeContext, notesToMarkdown } from '../notes'
import { NoteComposer, NoteList } from './Notes'

export function NotesButton() {
  const open = useStore((s) => s.notesOpen)
  const setOpen = useStore((s) => s.setNotesOpen)
  const count = useNotes((s) => s.notes.length)

  return (
    <button className={`ctrl notes-btn ${open ? 'is-active' : ''}`} onClick={() => setOpen(!open)}>
      Notes
      {count > 0 && <span className="notes-btn__count">{count}</span>}
    </button>
  )
}

export default function NotesSheet() {
  const open = useStore((s) => s.notesOpen)
  const setOpen = useStore((s) => s.setNotesOpen)
  const journeyId = useStore((s) => s.journeyId)
  const selectedNode = useStore((s) => s.selectedNode)
  const notes = useNotes((s) => s.notes)
  const [filter, setFilter] = useState('all')

  // Default the composer to whatever the user is currently looking at.
  const context = selectedNode
    ? { kind: 'structure', id: selectedNode }
    : { kind: 'journey', id: journeyId }
  const { label } = describeContext(context)

  const visible = filter === 'all' ? notes : notes.filter((n) => n.context?.kind === filter)

  const download = () => {
    const blob = new Blob([notesToMarkdown(notes)], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `neuroflow-notes-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      {open && <div className="sheet-scrim" onClick={() => setOpen(false)} />}

      <aside className={`sheet ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="sheet__grip" onClick={() => setOpen(false)} />

        <div className="sheet__head">
          <div>
            <h2>Notes</h2>
            <p>Saved in this browser only. Nothing is uploaded.</p>
          </div>
          <button className="ctrl" onClick={download} disabled={notes.length === 0}>
            Export markdown
          </button>
        </div>

        <div className="sheet__compose">
          <span className="sheet__target">
            Writing against <strong>{label}</strong>
          </span>
          <NoteComposer context={context} placeholder={`Note on ${label}…`} compact />
        </div>

        <div className="filters">
          {['all', 'structure', 'journey'].map((k) => (
            <button
              key={k}
              className={`ctrl ctrl--tiny ${filter === k ? 'is-active' : ''}`}
              onClick={() => setFilter(k)}
            >
              {k === 'all' ? `All (${notes.length})` : k}
            </button>
          ))}
        </div>

        <div className="sheet__list">
          <NoteList
            notes={visible}
            showContext
            empty={
              notes.length === 0
                ? 'No notes yet. Anything you write here is filed against the structure or pathway you were looking at.'
                : 'Nothing in this category yet.'
            }
          />
        </div>
      </aside>
    </>
  )
}

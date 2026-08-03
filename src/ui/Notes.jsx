import { useState } from 'react'
import { useNotes, describeContext, notesToMarkdown } from '../notes'
import { useStore } from '../store'

export function NoteComposer({ context, placeholder = 'Write a note…', compact = false }) {
  const [body, setBody] = useState('')
  const addNote = useNotes((s) => s.addNote)

  const submit = () => {
    if (!body.trim()) return
    addNote({ body, context })
    setBody('')
  }

  return (
    <div className={`composer ${compact ? 'composer--compact' : ''}`}>
      <textarea
        value={body}
        placeholder={placeholder}
        rows={compact ? 2 : 3}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
        }}
      />
      <div className="composer__row">
        <span className="composer__hint">⌘↵ to save</span>
        <button className="ctrl ctrl--primary" onClick={submit} disabled={!body.trim()}>
          Save note
        </button>
      </div>
    </div>
  )
}

function NoteCard({ note, showContext }) {
  const removeNote = useNotes((s) => s.removeNote)
  const updateNote = useNotes((s) => s.updateNote)
  const exploreStructure = useStore((s) => s.exploreStructure)
  const exploreJourney = useStore((s) => s.exploreJourney)
  const openLesson = useStore((s) => s.openLesson)
  const openEpisode = useStore((s) => s.openEpisode)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note.body)

  const { kind, label } = describeContext(note.context)

  const jump = () => {
    const ctx = note.context
    if (!ctx) return
    if (ctx.kind === 'structure') exploreStructure(ctx.id)
    if (ctx.kind === 'journey') exploreJourney(ctx.id)
    if (ctx.kind === 'lesson') openLesson(ctx.id)
    if (ctx.kind === 'episode') openEpisode(ctx.id)
  }

  return (
    <div className="note">
      {showContext && note.context && (
        <button className="note__context" onClick={jump}>
          <span className="note__kind">{kind}</span>
          {label}
        </button>
      )}

      {editing ? (
        <>
          <textarea rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="note__actions">
            <button className="ctrl ctrl--tiny" onClick={() => { updateNote(note.id, draft); setEditing(false) }}>
              Save
            </button>
            <button className="ctrl ctrl--tiny" onClick={() => { setDraft(note.body); setEditing(false) }}>
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="note__body">{note.body}</p>
          <div className="note__actions">
            <span className="note__date">
              {new Date(note.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
            <button className="ctrl ctrl--tiny" onClick={() => setEditing(true)}>Edit</button>
            <button className="ctrl ctrl--tiny" onClick={() => removeNote(note.id)}>Delete</button>
          </div>
        </>
      )}
    </div>
  )
}

export function NoteList({ notes, empty, showContext = false }) {
  if (notes.length === 0) return <p className="empty">{empty}</p>
  return (
    <div className="note-list">
      {notes.map((n) => <NoteCard key={n.id} note={n} showContext={showContext} />)}
    </div>
  )
}

export default function NotesPage() {
  const notes = useNotes((s) => s.notes)
  const [filter, setFilter] = useState('all')

  const kinds = ['all', 'lesson', 'structure', 'journey', 'episode']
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
    <div className="page">
      <header className="page__head">
        <h1>Notes</h1>
        <p>
          Everything you have written, grouped by what it was written against. Stored in this
          browser only — nothing is uploaded.
        </p>
      </header>

      <div className="notes-toolbar">
        <div className="filters">
          {kinds.map((k) => (
            <button
              key={k}
              className={`ctrl ctrl--tiny ${filter === k ? 'is-active' : ''}`}
              onClick={() => setFilter(k)}
            >
              {k === 'all' ? `All (${notes.length})` : k}
            </button>
          ))}
        </div>
        <button className="ctrl" onClick={download} disabled={notes.length === 0}>
          Export markdown
        </button>
      </div>

      <div className="notes-compose">
        <NoteComposer context={null} placeholder="A general note — an idea, a question, something to look up later…" />
      </div>

      <NoteList
        notes={visible}
        showContext
        empty={
          notes.length === 0
            ? 'No notes yet. Add one from any lesson, structure or pathway and it will collect here.'
            : 'Nothing in this category yet.'
        }
      />
    </div>
  )
}

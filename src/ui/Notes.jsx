import { useState } from 'react'
import { useNotes, describeContext } from '../notes'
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
  const selectNode = useStore((s) => s.selectNode)
  const selectJourney = useStore((s) => s.selectJourney)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note.body)

  const { kind, label } = describeContext(note.context)
  const linkable = kind !== 'general'

  const jump = () => {
    const ctx = note.context
    if (!ctx) return
    if (ctx.kind === 'structure') selectNode(ctx.id)
    if (ctx.kind === 'journey') selectJourney(ctx.id)
  }

  return (
    <div className="note">
      {showContext && linkable && (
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

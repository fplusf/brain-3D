import { useStore } from '../store'
import { useNotes } from '../notes'

const MODULES = [
  { id: 'learn', label: 'Learn', hint: 'Guided lessons' },
  { id: 'explore', label: 'Explore', hint: '3D brain' },
  { id: 'companion', label: 'Companion', hint: 'Podcast pairing' },
  { id: 'notes', label: 'Notes', hint: 'Your notebook' },
]

export default function Nav() {
  const module = useStore((s) => s.module)
  const setModule = useStore((s) => s.setModule)
  const count = useNotes((s) => s.notes.length)

  return (
    <nav className="nav">
      <div className="nav__brand">
        <span className="brand__mark" />
        <div>
          <strong>Neuroflow</strong>
          <span>See how your brain makes a mood</span>
        </div>
      </div>

      <div className="nav__tabs">
        {MODULES.map((m) => (
          <button
            key={m.id}
            className={`tab ${module === m.id ? 'is-active' : ''}`}
            onClick={() => setModule(m.id)}
          >
            <span className="tab__row">
              {m.label}
              {m.id === 'notes' && count > 0 && <span className="tab__badge">{count}</span>}
            </span>
            <span className="tab__hint">{m.hint}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

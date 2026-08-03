import { useState } from 'react'
import { ENTRY_CHIPS, PERTURBATION_BY_ID } from '../data/perturbations'
import { useStore } from '../store'
import { Icon } from './icons'

// The front door. A question, four chips, and you are inside your own synapse
// before you have read anything.
//
// The framing matters as much as the speed: picking "slept badly" models what a
// short night does, it does not record anything about the person picking it. The
// copy is written so that reading is never mistaken for being assessed.
export default function StateEntryScreen() {
  const entryOpen = useStore((s) => s.entryOpen)
  const applyEntry = useStore((s) => s.applyEntry)
  const skipEntry = useStore((s) => s.skipEntry)
  const [picked, setPicked] = useState([])

  if (!entryOpen) return null

  const toggle = (id) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <div className="entry">
      <div className="entry__inner">
        <span className="entry__eyebrow">Neuroflow</span>
        <h1>How&apos;s your brain right now?</h1>
        <p className="entry__sub">
          Pick anything that applies and the model resolves to it — the pathway, the synapse and the
          meters all shift together. This is a model of what these things do, not an assessment of you.
        </p>

        <div className="entry__chips">
          {ENTRY_CHIPS.map((chip) => {
            const p = PERTURBATION_BY_ID[chip.id]
            const on = picked.includes(chip.id)
            return (
              <button
                key={chip.id}
                className={`entry__chip ${on ? 'is-on' : ''}`}
                style={{ '--tint': p.color }}
                onClick={() => toggle(chip.id)}
                aria-pressed={on}
              >
                <Icon name={p.icon} size={26} />
                <span className="entry__chip-label">{chip.label}</span>
                <span className="entry__chip-sub">{p.sublabel}</span>
              </button>
            )
          })}
        </div>

        <div className="entry__actions">
          <button
            className="ctrl ctrl--primary entry__go"
            onClick={() => applyEntry(picked)}
            disabled={!picked.length}
          >
            {picked.length ? `Show me — ${picked.length} applied` : 'Pick one to continue'}
          </button>
          <button className="entry__skip" onClick={skipEntry}>
            Skip — just explore the pathways →
          </button>
        </div>
      </div>
    </div>
  )
}

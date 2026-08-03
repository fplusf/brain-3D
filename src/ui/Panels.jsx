import { useState } from 'react'
import { JOURNEYS, METERS, MOLECULES, NODES } from '../data/atlas'
import { useStore, meterValues } from '../store'
import { useNotes } from '../notes'
import { NoteComposer, NoteList } from './Notes'

function NoteDrawer({ context, placeholder }) {
  const [open, setOpen] = useState(false)
  const notes = useNotes((s) => s.notes)
  const mine = notes.filter(
    (n) => n.context?.kind === context.kind && n.context?.id === context.id,
  )

  return (
    <div className="note-drawer">
      <button className="note-drawer__toggle" onClick={() => setOpen((o) => !o)}>
        {open ? 'Hide notes' : 'Add a note'}
        {mine.length > 0 && <span className="note-drawer__count">{mine.length}</span>}
      </button>
      {open && (
        <>
          <NoteComposer context={context} placeholder={placeholder} compact />
          <NoteList notes={mine} empty="Nothing saved here yet." />
        </>
      )}
    </div>
  )
}

export function JourneyPicker() {
  const journeyId = useStore((s) => s.journeyId)
  const selectJourney = useStore((s) => s.selectJourney)

  return (
    <aside className="panel panel--left">
      <div className="brand">
        <span className="brand__mark" />
        <div>
          <h1>Neuroflow</h1>
          <p>Trace a signal from the world to your state of mind</p>
        </div>
      </div>

      <div className="journeys">
        {JOURNEYS.map((j) => (
          <button
            key={j.id}
            className={`journey ${j.id === journeyId ? 'is-active' : ''}`}
            style={{ '--tint': j.tint }}
            onClick={() => selectJourney(j.id)}
          >
            <span className="journey__title">{j.title}</span>
            <span className="journey__tagline">{j.tagline}</span>
            <span className="journey__question">{j.question}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}

function Meters({ journey }) {
  const stepIndex = useStore((s) => s.stepIndex)
  const progress = useStore((s) => s.progress)
  const values = meterValues(journey, stepIndex, progress)

  return (
    <div className="meters">
      <h3>Resulting state</h3>
      {METERS.map((m) => (
        <div className="meter" key={m.id}>
          <span className="meter__label">{m.label}</span>
          <div className="meter__track">
            <div
              className="meter__fill"
              style={{ width: `${values[m.id]}%`, background: m.color }}
            />
            <div className="meter__baseline" />
          </div>
        </div>
      ))}
    </div>
  )
}

function StepDetail({ journey }) {
  const stepIndex = useStore((s) => s.stepIndex)
  const step = journey.steps[stepIndex]
  const molecule = MOLECULES[step.molecule]

  return (
    <div className="detail">
      <div className="detail__route">
        <span>{NODES[step.from].name}</span>
        <span className="detail__arrow" style={{ color: molecule.color }}>→</span>
        <span>{NODES[step.to].name}</span>
      </div>
      <span className="chip" style={{ '--tint': molecule.color }}>{molecule.name}</span>
      <h2>{step.title}</h2>
      <p>{step.body}</p>
      <NoteDrawer
        context={{ kind: 'journey', id: journey.id }}
        placeholder={`Note on ${journey.title}…`}
      />
    </div>
  )
}

function NodeDetail({ id, onBack }) {
  const node = NODES[id]
  const selectNode = useStore((s) => s.selectNode)

  return (
    <div className="detail">
      <button className="back" onClick={onBack}>← Back to the pathway</button>
      <span className="chip chip--muted">{node.group}</span>
      <h2>{node.name}</h2>
      <p className="detail__short">{node.short}</p>
      <p>{node.function}</p>

      <dl className="facts">
        <dt>Inputs</dt>
        <dd>{node.inputs.join(' · ')}</dd>
        <dt>Outputs</dt>
        <dd>{node.outputs.join(' · ')}</dd>
        <dt>When it goes wrong</dt>
        <dd>{node.disorders.join(' · ')}</dd>
      </dl>

      <div className="related">
        {node.related.filter((r) => NODES[r]).map((r) => (
          <button key={r} onClick={() => selectNode(r)}>{NODES[r].name}</button>
        ))}
      </div>

      <NoteDrawer
        context={{ kind: 'structure', id }}
        placeholder={`Note on the ${node.name.toLowerCase()}…`}
      />
    </div>
  )
}

export function DetailPanel({ journey }) {
  const selectedNode = useStore((s) => s.selectedNode)
  const selectNode = useStore((s) => s.selectNode)

  return (
    <aside className="panel panel--right">
      {selectedNode ? (
        <NodeDetail id={selectedNode} onBack={() => selectNode(null)} />
      ) : (
        <StepDetail journey={journey} />
      )}
      <Meters journey={journey} />
    </aside>
  )
}

function Outcome({ journey }) {
  const stepIndex = useStore((s) => s.stepIndex)
  const progress = useStore((s) => s.progress)
  const done = stepIndex === journey.steps.length - 1 && progress >= 1
  if (!done) return null
  return <p className="outcome" style={{ '--tint': journey.tint }}>{journey.outcome}</p>
}

export function Timeline({ journey }) {
  const stepIndex = useStore((s) => s.stepIndex)
  const progress = useStore((s) => s.progress)
  const playing = useStore((s) => s.playing)
  const speed = useStore((s) => s.speed)
  const setStep = useStore((s) => s.setStep)
  const togglePlay = useStore((s) => s.togglePlay)
  const setSpeed = useStore((s) => s.setSpeed)
  const restart = useStore((s) => s.restart)

  return (
    <div className="timeline">
      <Outcome journey={journey} />

      <div className="timeline__steps">
        {journey.steps.map((step, i) => {
          const state = i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'pending'
          return (
            <button
              key={i}
              className={`tstep is-${state}`}
              style={{ '--tint': MOLECULES[step.molecule].color }}
              onClick={() => setStep(i)}
            >
              <span className="tstep__bar">
                <span
                  className="tstep__fill"
                  style={{ width: state === 'done' ? '100%' : state === 'active' ? `${progress * 100}%` : '0%' }}
                />
              </span>
              <span className="tstep__index">{String(i + 1).padStart(2, '0')}</span>
              <span className="tstep__title">{step.title}</span>
            </button>
          )
        })}
      </div>

      <div className="controls">
        <button className="ctrl ctrl--primary" onClick={togglePlay}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button className="ctrl" onClick={restart}>Restart</button>
        <div className="speeds">
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              className={`ctrl ctrl--tiny ${speed === s ? 'is-active' : ''}`}
              onClick={() => setSpeed(s)}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

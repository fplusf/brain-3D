import {
  JOURNEYS, METERS, MOLECULES, MOLECULE_NOTES, NODES, SYNAPSE_PHASES,
} from '../data/atlas'
import { useStore, meterValues } from '../store'
import { JOURNEY_SOURCES, ATTRIBUTION } from '../data/sources'
import { NotesButton } from './NotesSheet'

// Practical takeaways plus links out. Deliberately at the bottom of the panel:
// the visualisation is the point, this is where to go once it has landed.
function GoDeeper({ journeyId }) {
  const source = JOURNEY_SOURCES[journeyId]
  if (!source) return null

  return (
    <div className="deeper">
      <h3 className="section-label">In practice</h3>
      <ul className="practice">
        {source.practice.map((p, i) => (
          <li key={i}>
            <span>{p.text}</span>
            {p.note && <em>{p.note}</em>}
          </li>
        ))}
      </ul>

      <h3 className="section-label">Go deeper</h3>
      {source.links.map((link) => (
        <a
          key={link.url}
          className="source"
          href={link.url}
          target="_blank"
          rel="noreferrer noopener"
        >
          <span className="source__show">{ATTRIBUTION.label}{link.kind ? ` · ${link.kind}` : ''}</span>
          <span className="source__title">{link.title} ↗</span>
        </a>
      ))}
      <p className="source__note">{ATTRIBUTION.note}</p>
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
            <div className="meter__fill" style={{ width: `${values[m.id]}%`, background: m.color }} />
            <div className="meter__baseline" />
          </div>
        </div>
      ))}
    </div>
  )
}

function StructureBrief({ id }) {
  const selectNode = useStore((s) => s.selectNode)
  const node = NODES[id]
  if (!node) return null
  return (
    <button className="brief" onClick={() => selectNode(id)}>
      <span className="brief__name">{node.name}</span>
      <span className="brief__short">{node.short}</span>
    </button>
  )
}

function MoleculeCard({ id }) {
  const molecule = MOLECULES[id]
  const notes = MOLECULE_NOTES[id]
  if (!molecule || !notes) return null

  return (
    <div className="mol" style={{ '--tint': molecule.color }}>
      <div className="mol__head">
        <span className="mol__dot" />
        <strong>{molecule.name}</strong>
      </div>
      <p className="mol__role">{notes.role}</p>
      <dl className="facts">
        <dt>Where it comes from</dt>
        <dd>{notes.made}</dd>
        <dt>How it ends</dt>
        <dd>{notes.clears}</dd>
      </dl>
      <p className="mol__note">{notes.note}</p>
    </div>
  )
}

function SynapseGuide() {
  const phase = useStore((s) => s.synapsePhase)
  const journeyId = useStore((s) => s.journeyId)
  const stepIndex = useStore((s) => s.stepIndex)
  const journey = JOURNEYS.find((j) => j.id === journeyId)
  const step = journey.steps[stepIndex]

  return (
    <div className="detail">
      <span className="chip chip--muted">Molecular scale</span>
      <h2>Inside a single synapse</h2>
      <p className="detail__short">
        This is the machinery behind every arrow in the pathway view — the point where an
        electrical signal becomes a chemical one and back again.
      </p>

      <ol className="phases">
        {SYNAPSE_PHASES.map((p, i) => (
          <li key={p.id} className={`phase ${i === phase ? 'is-current' : ''}`}>
            <span className="phase__n">{i + 1}</span>
            <div>
              <strong>{p.title}</strong>
              <p>{p.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <MoleculeCard id={step.molecule} />
    </div>
  )
}

function StepDetail({ journey }) {
  const stepIndex = useStore((s) => s.stepIndex)
  const step = journey.steps[stepIndex]
  const molecule = MOLECULES[step.molecule]
  const setScale = useStore((s) => s.setScale)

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

      <button className="zoom-cta" onClick={() => setScale('synapse')}>
        <span className="zoom-cta__kind">Zoom in · Z</span>
        <span className="zoom-cta__title">See this happen at the synapse</span>
        <span className="zoom-cta__caption">
          Calcium channels, vesicle fusion, receptors and reuptake — the machinery behind this arrow.
        </span>
      </button>

      <MoleculeCard id={step.molecule} />

      <h3 className="section-label">Structures in this step</h3>
      <StructureBrief id={step.from} />
      <StructureBrief id={step.to} />

      <GoDeeper journeyId={journey.id} />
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

      <h3 className="section-label">Connected structures</h3>
      <div className="related">
        {node.related.filter((r) => NODES[r]).map((r) => (
          <button key={r} onClick={() => selectNode(r)}>{NODES[r].name}</button>
        ))}
      </div>
    </div>
  )
}

export function DetailPanel({ journey }) {
  const selectedNode = useStore((s) => s.selectedNode)
  const selectNode = useStore((s) => s.selectNode)
  const scale = useStore((s) => s.scale)

  return (
    <aside className="panel panel--right">
      {scale === 'synapse' ? (
        <SynapseGuide />
      ) : selectedNode ? (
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
  const scale = useStore((s) => s.scale)
  const follow = useStore((s) => s.follow)
  const setStep = useStore((s) => s.setStep)
  const togglePlay = useStore((s) => s.togglePlay)
  const setSpeed = useStore((s) => s.setSpeed)
  const restart = useStore((s) => s.restart)
  const toggleScale = useStore((s) => s.toggleScale)
  const toggleFollow = useStore((s) => s.toggleFollow)
  const seek = useStore((s) => s.seek)
  const stepBy = useStore((s) => s.stepBy)

  const total = journey.steps.length
  const scrub = (stepIndex + progress) / total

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

      <input
        className="scrubber__range"
        type="range"
        min={0}
        max={1000}
        value={Math.round(scrub * 1000)}
        onChange={(e) => seek(Number(e.target.value) / 1000)}
      />

      <div className="controls">
        <div className="controls__group">
          <button className={`ctrl ${scale === 'synapse' ? 'is-active' : ''}`} onClick={toggleScale}>
            {scale === 'synapse' ? 'Back to brain' : 'Zoom to synapse'}
          </button>
          <button className={`ctrl ${follow ? 'is-active' : ''}`} onClick={toggleFollow}>
            {follow ? 'Camera: following' : 'Camera: free'}
          </button>
          <NotesButton />
        </div>

        <div className="transport">
          <button
            className="transport__btn"
            onClick={() => stepBy(-1)}
            disabled={stepIndex === 0}
            aria-label="Previous step"
          >
            <SkipIcon />
          </button>
          <button
            className="transport__btn transport__btn--primary"
            onClick={togglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            className="transport__btn"
            onClick={() => stepBy(1)}
            disabled={stepIndex === total - 1}
            aria-label="Next step"
          >
            <SkipIcon flip />
          </button>
          <button className="ctrl ctrl--tiny transport__restart" onClick={restart} aria-label="Restart">
            <RestartIcon />
          </button>
        </div>

        <div className="controls__group controls__group--right">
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
    </div>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
      <path d="M7 4.5v15l13-7.5-13-7.5z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
      <rect x="6" y="4.5" width="4.5" height="15" rx="1" />
      <rect x="13.5" y="4.5" width="4.5" height="15" rx="1" />
    </svg>
  )
}

function SkipIcon({ flip }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M6 5v14l11-7-11-7z" />
      <rect x="17" y="5" width="2.2" height="14" />
    </svg>
  )
}

function RestartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  )
}

import {
  METERS, MOLECULES, MOLECULE_NOTES, NODES, SYNAPSE_PHASES,
} from '../data/atlas'
import { MECHANISMS, LOCUS_LABEL } from '../data/mechanisms'
import { PERTURBATION_BY_ID } from '../data/perturbations'
import { useStore } from '../store'
import { labelFor } from '../engine/resolver'
import { useResolved } from '../engine/useResolved'
import { JOURNEY_SOURCES, ATTRIBUTION } from '../data/sources'
import { NotesButton } from './NotesSheet'
import { ClaimList, ConfidenceBadge } from './Confidence'
import { Icon } from './icons'
import TimeScrubber from './TimeScrubber'
import StackTray from './StackTray'
import AdvisoryBanner from './AdvisoryBanner'

export { default as Library } from './Library'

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

// ---------- the sticky chart -------------------------------------------------
// This never scrolls out of the panel. Whatever you are reading above it, the
// consequence of the current stack is on screen — which is the only way the
// reading and the numbers stay connected to each other.
function Meters() {
  const resolved = useResolved()
  const focusMeter = useStore((s) => s.focusMeter)
  const setFocusMeter = useStore((s) => s.setFocusMeter)
  const stack = useStore((s) => s.stack)
  const { meters, trueMeters, attribution } = resolved

  const active = stack.filter((e) => e.on).length
  const contributions = attribution[focusMeter] ?? []

  return (
    <div className="meters">
      <div className="meters__head">
        <h3>Resulting state</h3>
        <span className="meters__note">
          {active ? `${active} applied` : 'healthy control'}
        </span>
      </div>

      {METERS.map((m) => {
        const value = meters[m.id]
        const truth = trueMeters[m.id]
        // Where the two diverge, something in the stack is hiding a signal
        // rather than changing it. Caffeine on sleep pressure is the case this
        // exists for, and the gap closing is the crash.
        const masked = Math.abs(truth - value) > 1.5
        return (
          <button
            key={m.id}
            className={`meter ${focusMeter === m.id ? 'is-focus' : ''}`}
            onClick={() => setFocusMeter(m.id)}
            style={{ '--tint': m.color }}
          >
            <span className="meter__label">{m.label}</span>
            <span className="meter__track">
              <span className="meter__fill" style={{ width: `${value}%`, background: m.color }} />
              <span className="meter__baseline" />
              {masked && (
                <span
                  className="meter__ghost"
                  style={{ left: `${truth}%` }}
                  title={`Actually ${Math.round(truth)} — currently masked`}
                />
              )}
            </span>
            <span className="meter__value">{Math.round(value)}</span>
          </button>
        )
      })}

      {/* Meter attribution: the resolver already computes each perturbation's
          contribution, so "why do I feel jittery" is just that list, surfaced. */}
      <div className="attr">
        <span className="attr__head">{labelFor(focusMeter)} — what is moving it</span>
        {contributions.length ? (
          <ul className="attr__list">
            {contributions.map((c) => (
              <li key={c.perturbationId} className={c.coupling ? 'is-coupling' : ''}>
                <span className="attr__dot" style={{ background: c.color ?? '#8f9bc4' }} />
                <span className="attr__label">{c.label}</span>
                <span className={`attr__delta ${c.delta > 0 ? 'is-up' : 'is-down'}`}>
                  {c.delta > 0 ? '+' : '−'}{Math.abs(Math.round(c.delta))}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="attr__empty">Nothing applied is moving it — this is the journey alone.</p>
        )}
      </div>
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

// ---------- the perturbation card -------------------------------------------
function ProfileFacts({ perturbation }) {
  const p = perturbation.profile ?? {}
  const intensities = useResolved().intensities[perturbation.id]

  if (p.persistent) {
    return (
      <dl className="facts">
        <dt>Timescale</dt>
        <dd>Persistent — it does not rise or wash out, so there is no curve to scrub.</dd>
        <dt>Right now</dt>
        <dd>Fully applied.</dd>
      </dl>
    )
  }

  const hours = (m) => (m >= 60 ? `${(m / 60).toFixed(m % 60 ? 1 : 0)}h` : `${m} min`)
  return (
    <dl className="facts">
      <dt>Fast track</dt>
      <dd>
        Peaks at {hours(p.onsetMin ?? 0)}, then halves every {hours(p.halfLifeMin ?? 0)}.
        {p.initial ? ' Starts partly present rather than at zero.' : ''}
      </dd>
      {p.adaptive && (
        <>
          <dt>Slow track</dt>
          <dd>
            Starts mattering around day {p.adaptive.onsetDays}, fully in by day{' '}
            {p.adaptive.fullEffectDays}. {p.adaptive.note}
          </dd>
        </>
      )}
      <dt>Right now</dt>
      <dd>
        {Math.round((intensities?.fast ?? 0) * 100)}% on the fast track
        {p.adaptive ? `, ${Math.round((intensities?.slow ?? 0) * 100)}% on the slow one` : ''}.
      </dd>
    </dl>
  )
}

function PerturbationDetail({ id }) {
  const setFocus = useStore((s) => s.setFocus)
  const remove = useStore((s) => s.removePerturbation)
  const notes = useResolved().notes
  const stack = useStore((s) => s.stack)
  const p = PERTURBATION_BY_ID[id]
  if (!p) return null

  const mechanism = MECHANISMS[p.mechanismId]
  const mine = notes.filter((n) => n.perturbationId === id)
  const target = p.treats ? PERTURBATION_BY_ID[p.treats] : null
  const targetActive = target && stack.some((e) => e.id === target.id && e.on)

  const KIND = { state: 'Transient state', condition: 'Persistent condition', intervention: 'Intervention' }

  return (
    <div className="detail" style={{ '--tint': p.color }}>
      <button className="back" onClick={() => setFocus(null)}>← Back to the pathway step</button>

      <div className="pdetail__head">
        <span className="pdetail__icon"><Icon name={p.icon} size={24} /></span>
        <div>
          <span className="chip" style={{ '--tint': p.color }}>{KIND[p.kind]}</span>
          <h2>{p.label}</h2>
        </div>
      </div>
      <p className="detail__short">{p.sublabel}</p>

      {target && (
        <p className={`pdetail__target ${targetActive ? '' : 'is-warn'}`}>
          {targetActive
            ? `Acting on ${target.label}, which is in the stack — watch it work at the exact step that was weakened.`
            : `This is aimed at ${target.label}. With no condition to act on there is nothing for it to repair.`}
        </p>
      )}

      {mechanism && (
        <div className="mech" style={{ '--tint': MOLECULES[mechanism.molecule]?.color ?? p.color }}>
          <span className="mech__locus">{LOCUS_LABEL[mechanism.locus]}</span>
          <strong>{mechanism.headline}</strong>
          <p>{mechanism.detail}</p>
          <span className="mech__mol">
            <span className="mech__dot" />
            {MOLECULES[mechanism.molecule]?.name}
            {mechanism.blocked && ' · blocked'}
          </span>
        </div>
      )}

      {mine.length > 0 && (
        <>
          <h3 className="section-label">What changes, step by step</h3>
          <ul className="peffects">
            {mine.map((n, i) => (
              <li key={i} className={`peffect peffect--${n.confidence}`}>
                <span className="peffect__where">
                  {n.step === 'all' ? 'Throughout' : `Step ${n.step + 1}`}
                </span>
                <p>{n.note}</p>
                {n.confidence !== 'established' && <ConfidenceBadge level={n.confidence} />}
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="section-label">Timescale</h3>
      <ProfileFacts perturbation={p} />

      <h3 className="section-label">What we actually know</h3>
      <ClaimList claims={p.claims} />

      {p.advisory && <p className="pdetail__advisory">{p.advisory}</p>}

      <MoleculeCard id={mechanism?.molecule} />

      <button className="ctrl pdetail__remove" onClick={() => remove(id)}>
        Remove from the stack
      </button>
    </div>
  )
}

// ---------- stack summary at the top of the panel ---------------------------
function StackSummary() {
  const stack = useStore((s) => s.stack)
  const focusId = useStore((s) => s.focusId)
  const focusPerturbation = useStore((s) => s.focusPerturbation)
  if (!stack.length) return null

  return (
    <div className="ssum">
      <h3 className="section-label section-label--tight">Applied</h3>
      {stack.map(({ id, on }) => {
        const p = PERTURBATION_BY_ID[id]
        if (!p) return null
        return (
          <button
            key={id}
            className={`ssum__row ${on ? '' : 'is-off'} ${focusId === id ? 'is-focus' : ''}`}
            style={{ '--tint': p.color }}
            onClick={() => focusPerturbation(id)}
          >
            <span className="ssum__icon"><Icon name={p.icon} size={14} /></span>
            <span className="ssum__label">{p.label}</span>
            <span className="ssum__kind">{on ? p.kind : 'muted'}</span>
          </button>
        )
      })}
    </div>
  )
}

function SynapseGuide() {
  const phase = useStore((s) => s.synapsePhase)
  const resolved = useResolved()
  const step = resolved.step
  const driver = step.drivenBy ? PERTURBATION_BY_ID[step.drivenBy] : null

  return (
    <div className="detail">
      <span className="chip chip--muted">Molecular scale</span>
      <h2>Inside a single synapse</h2>
      <p className="detail__short">
        This is the machinery behind every arrow in the pathway view — the point where an
        electrical signal becomes a chemical one and back again.
      </p>

      {driver && (
        <p className="synapse__driver" style={{ '--tint': driver.color }}>
          <Icon name={driver.icon} size={14} />
          <span>
            <strong>{driver.label}</strong> is acting here — the molecule and the receptor state you
            are looking at are its doing, not the healthy pathway&apos;s.
          </span>
        </p>
      )}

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
  const resolved = useResolved()
  const setScale = useStore((s) => s.setScale)
  const setFocus = useStore((s) => s.setFocus)
  const step = journey.steps[stepIndex]
  const molecule = MOLECULES[resolved.step.molecule] ?? MOLECULES[step.molecule]
  const confidence = resolved.stepConfidence[stepIndex]

  // Anything the stack is saying about the arrow currently on screen.
  const onThisStep = resolved.notes.filter(
    (n) => n.step === 'all' || n.step === stepIndex,
  )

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

      {confidence !== 'established' && (
        <p className="step__conf">
          <ConfidenceBadge level={confidence} />
          <span>
            Something in the stack is modifying this step on a claim that is not settled — which is
            why the pathway is drawn dashed rather than solid.
          </span>
        </p>
      )}

      {onThisStep.length > 0 && (
        <div className="diffs">
          <h3 className="section-label section-label--tight">The stack changes this step</h3>
          {onThisStep.map((n, i) => (
            <button
              key={i}
              className={`diff diff--${n.confidence}`}
              style={{ '--tint': n.color }}
              onClick={() => setFocus(n.perturbationId)}
            >
              <span className="diff__who">{n.label}</span>
              <span className="diff__note">{n.note}</span>
            </button>
          ))}
        </div>
      )}

      <button className="zoom-cta" onClick={() => setScale('synapse')}>
        <span className="zoom-cta__kind">Zoom in · Z</span>
        <span className="zoom-cta__title">See this happen at the synapse</span>
        <span className="zoom-cta__caption">
          Calcium channels, vesicle fusion, receptors and reuptake — the machinery behind this arrow.
        </span>
      </button>

      <MoleculeCard id={resolved.step.molecule} />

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
  const focusId = useStore((s) => s.focusId)
  const toggleRightPanel = useStore((s) => s.toggleRightPanel)
  const mobile = useStore((s) => s.mobile)

  return (
    <aside className="panel panel--right">
      <button className="panel__close panel__close--right" onClick={toggleRightPanel} aria-label="Close panel" title="Close panel">
        <Icon name={mobile ? 'chevronDown' : 'chevronRight'} size={15} />
      </button>
      {/* Scrolls. However long it gets, the chart below does not move. */}
      <div className="panel__scroll">
        <AdvisoryBanner />
        <StackSummary />
        {scale === 'synapse' ? (
          <SynapseGuide />
        ) : focusId ? (
          <PerturbationDetail id={focusId} />
        ) : selectedNode ? (
          <NodeDetail id={selectedNode} onBack={() => selectNode(null)} />
        ) : (
          <StepDetail journey={journey} />
        )}
      </div>

      {/* Pinned. */}
      <div className="panel__sticky">
        <Meters />
      </div>
    </aside>
  )
}

function Outcome({ journey }) {
  const stepIndex = useStore((s) => s.stepIndex)
  const progress = useStore((s) => s.progress)
  const stack = useStore((s) => s.stack)
  const done = stepIndex === journey.steps.length - 1 && progress >= 1
  if (!done) return null
  return (
    <p className="outcome" style={{ '--tint': journey.tint }}>
      {journey.outcome}
      {stack.some((e) => e.on) && (
        <em> That is the healthy chain. What you are watching is that chain with the stack applied on top.</em>
      )}
    </p>
  )
}

// The stack reduced to icons: enough to see what is applied without spending a
// row on it. Clicking one opens its detail in the right panel.
function MiniStack() {
  const stack = useStore((s) => s.stack)
  const focusPerturbation = useStore((s) => s.focusPerturbation)
  if (!stack.length) return null

  return (
    <span className="ministack">
      {stack.map(({ id, on }) => {
        const p = PERTURBATION_BY_ID[id]
        if (!p) return null
        return (
          <button
            key={id}
            className={`ministack__chip ${on ? '' : 'is-off'}`}
            style={{ '--tint': p.color }}
            onClick={() => focusPerturbation(id)}
            title={p.label}
            aria-label={p.label}
          >
            <Icon name={p.icon} size={13} />
          </button>
        )
      })}
    </span>
  )
}

export function Timeline({ journey }) {
  const stepIndex = useStore((s) => s.stepIndex)
  const progress = useStore((s) => s.progress)
  const playing = useStore((s) => s.playing)
  const speed = useStore((s) => s.speed)
  const scale = useStore((s) => s.scale)
  const follow = useStore((s) => s.follow)
  const timeMode = useStore((s) => s.timeMode)
  const dockOpen = useStore((s) => s.dockOpen)
  const toggleDock = useStore((s) => s.toggleDock)
  const resolved = useResolved()
  const setStep = useStore((s) => s.setStep)
  const togglePlay = useStore((s) => s.togglePlay)
  const setSpeed = useStore((s) => s.setSpeed)
  const restart = useStore((s) => s.restart)
  const toggleScale = useStore((s) => s.toggleScale)
  const toggleFollow = useStore((s) => s.toggleFollow)
  const recenter = useStore((s) => s.recenter)
  const setTimeMode = useStore((s) => s.setTimeMode)
  const seek = useStore((s) => s.seek)
  const stepBy = useStore((s) => s.stepBy)
  const fullscreen = useStore((s) => s.fullscreen)
  const toggleFullscreen = useStore((s) => s.toggleFullscreen)

  const total = journey.steps.length
  const scrub = (stepIndex + progress) / total
  // No time axis unless something transient is applied — a persistent condition
  // has no curve, and offering to scrub one would be a lie.
  const canTime = resolved.hasTransient

  // Collapsed by default: this panel is an overlay on the brain, and the brain is
  // the product. Everything needed to keep watching — scrub, step, play, and the
  // stack as icon chips — stays in the slim bar; the reading surfaces open on
  // demand.
  if (!dockOpen) {
    return (
      <div className="timeline is-collapsed">
        <input
          className="scrubber__range scrubber__range--edge"
          type="range"
          min={0}
          max={1000}
          value={Math.round(scrub * 1000)}
          onChange={(e) => seek(Number(e.target.value) / 1000)}
          aria-label="Step scrubber"
        />

        <div className="dock">
          <button className="dock__grip" onClick={toggleDock} aria-expanded={false} title="Show controls">
            <Icon name="chevronUp" size={14} />
          </button>

          <span className="dock__step">
            <span className="dock__index">{String(stepIndex + 1).padStart(2, '0')}</span>
            <span className="dock__title">{journey.steps[stepIndex].title}</span>
          </span>

          <MiniStack />

          <div className="transport transport--slim">
            <button className="transport__btn" onClick={() => stepBy(-1)} disabled={stepIndex === 0} aria-label="Previous step">
              <SkipIcon flip />
            </button>
            <button
              className="transport__btn transport__btn--primary"
              onClick={togglePlay}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button className="transport__btn" onClick={() => stepBy(1)} disabled={stepIndex === total - 1} aria-label="Next step">
              <SkipIcon />
            </button>
          </div>

          <button
            className="ctrl ctrl--tiny ctrl--icon"
            onClick={toggleFullscreen}
            title="Fullscreen the brain (F)"
            aria-label="Fullscreen"
          >
            <Icon name="expand" size={13} />
          </button>

          <NotesButton />
        </div>
      </div>
    )
  }

  return (
    <div className="timeline">
      <button className="dock__grip dock__grip--open" onClick={toggleDock} aria-expanded title="Hide controls">
        <Icon name="chevronDown" size={14} />
      </button>

      <Outcome journey={journey} />
      <StackTray />

      {timeMode && canTime && <TimeScrubber />}

      <div className="timeline__steps">
        {journey.steps.map((step, i) => {
          const state = i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'pending'
          const confidence = resolved.stepConfidence[i]
          return (
            <button
              key={i}
              className={`tstep is-${state} tstep--${confidence}`}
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
        aria-label="Step scrubber"
      />

      <div className="controls">
        <div className="controls__group">
          <button className={`ctrl ${scale === 'synapse' ? 'is-active' : ''}`} onClick={toggleScale}>
            {scale === 'synapse' ? 'Back to brain' : 'Zoom to synapse'}
          </button>
          <button className={`ctrl ${follow ? 'is-active' : ''}`} onClick={toggleFollow}>
            {follow ? 'Camera: following' : 'Camera: free'}
          </button>
          <button className="ctrl" onClick={recenter} title="Drop the pan and zoom (C)">
            <span className="ctrl__icon"><Icon name="center" size={13} /></span>
            Center
          </button>
          <button
            className={`ctrl ${timeMode && canTime ? 'is-active' : ''}`}
            onClick={() => setTimeMode(!timeMode)}
            disabled={!canTime}
            title={canTime ? 'Show the time axis' : 'Add a state or an intervention to get a time axis'}
          >
            <span className="ctrl__icon"><Icon name="clock" size={13} /></span>
            Time
          </button>
          <button className="ctrl" onClick={toggleFullscreen} title="Fullscreen the brain (F)">
            <span className="ctrl__icon"><Icon name="expand" size={13} /></span>
            Fullscreen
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
            <SkipIcon flip />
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
            <SkipIcon />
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

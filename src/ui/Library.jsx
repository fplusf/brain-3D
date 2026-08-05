import { JOURNEYS } from '../data/atlas'
import { GROUPS, PERTURBATIONS, PERTURBATION_BY_ID, PRESETS } from '../data/perturbations'
import { useStore } from '../store'
import { Icon } from './icons'

// The left panel. Four blocks, hard-separated, because the separation is itself
// the lesson: a coffee and a bad night are things that happened today and will be
// gone by tomorrow; ADHD is not; a drug is a third kind of thing again. Sorting
// them into one undifferentiated list would quietly claim they are comparable.

function Row({ icon, label, sublabel, color, applied, muted, hint, onClick, onRemove }) {
  return (
    <div className={`row ${applied ? 'is-applied' : ''} ${muted ? 'is-muted' : ''}`} style={{ '--tint': color }}>
      <button className="row__main" onClick={onClick}>
        <span className="row__icon"><Icon name={icon} size={17} /></span>
        <span className="row__text">
          <span className="row__label">{label}</span>
          <span className="row__sub">{hint ?? sublabel}</span>
        </span>
      </button>
      {applied && onRemove && (
        <button className="row__remove" onClick={onRemove} aria-label={`Remove ${label}`} title="Remove">
          <Icon name="cross" size={12} />
        </button>
      )}
      <span className="row__edge" aria-hidden="true" />
    </div>
  )
}

function Divider({ label, hint }) {
  return (
    <div className="divider">
      <span className="divider__label">{label}</span>
      <span className="divider__rule" />
      {hint && <span className="divider__hint">{hint}</span>}
    </div>
  )
}

export default function Library() {
  const journeyId = useStore((s) => s.journeyId)
  const stack = useStore((s) => s.stack)
  const focusId = useStore((s) => s.focusId)
  const selectJourney = useStore((s) => s.selectJourney)
  const selectPerturbation = useStore((s) => s.selectPerturbation)
  const removePerturbation = useStore((s) => s.removePerturbation)
  const applyPreset = useStore((s) => s.applyPreset)
  const toggleLeftPanel = useStore((s) => s.toggleLeftPanel)
  const mobile = useStore((s) => s.mobile)

  const activeIds = new Set(stack.filter((e) => e.on).map((e) => e.id))
  const inStack = new Set(stack.map((e) => e.id))

  return (
    <aside className="panel panel--left">
      <div className="brand">
        <span className="brand__mark" />
        <div>
          <h1>Neuroflow</h1>
          <p>Trace a signal from the world to your state of mind</p>
        </div>
        {/* The arrow points where the panel goes: sideways out of the column
            layout, downwards out of the sheet one. */}
        <button className="panel__close" onClick={toggleLeftPanel} aria-label="Close panel" title="Close panel">
          <Icon name={mobile ? 'chevronDown' : 'chevronLeft'} size={15} />
        </button>
      </div>

      <Divider label="Healthy pathways" hint="The control" />
      <div className="rows">
        {JOURNEYS.map((j) => (
          <div key={j.id} className={`row row--journey ${j.id === journeyId && !focusId ? 'is-current' : ''}`} style={{ '--tint': j.tint }}>
            <button className="row__main" onClick={() => selectJourney(j.id)}>
              <span className="row__icon"><Icon name={j.id} size={17} /></span>
              <span className="row__text">
                <span className="row__label">{j.title}</span>
                <span className="row__sub row__sub--italic">{j.question}</span>
              </span>
            </button>
            <span className="row__edge" aria-hidden="true" />
          </div>
        ))}
      </div>

      {GROUPS.map((group) => {
        const items = PERTURBATIONS.filter((p) => p.kind === group.kind)
        return (
          <div key={group.kind} className={`group group--${group.kind}`}>
            <Divider label={group.label} hint={group.hint} />
            <div className="rows">
              {items.map((p) => {
                const target = p.treats ? PERTURBATION_BY_ID[p.treats] : null
                const needsTarget = target && !inStack.has(target.id)
                return (
                  <Row
                    key={p.id}
                    icon={p.icon}
                    label={p.label}
                    sublabel={p.sublabel}
                    color={p.color}
                    applied={activeIds.has(p.id)}
                    muted={needsTarget}
                    hint={needsTarget ? `Acts on ${target.label} — adds it too` : undefined}
                    onClick={() => selectPerturbation(p.id)}
                    onRemove={() => removePerturbation(p.id)}
                  />
                )
              })}
            </div>
          </div>
        )
      })}

      <Divider label="Try a stack" hint="Preset + time scrub" />
      <div className="rows">
        {PRESETS.map((preset) => (
          <button key={preset.id} className="preset" onClick={() => applyPreset(preset)}>
            <span className="preset__label">{preset.label}</span>
            <span className="preset__caption">{preset.caption}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}

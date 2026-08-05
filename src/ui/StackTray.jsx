import { PERTURBATION_BY_ID } from '../data/perturbations'
import { useStore } from '../store'
import { Icon } from './icons'

// The toy. Chips are instant and reversible — every add, mute and remove
// re-runs the resolver and the meters tween to the new sum. Nothing here is
// modal and nothing needs confirming, which is the point: the fastest way to
// understand that stacking is a sum is to be able to take one thing away.
export default function StackTray() {
  const stack = useStore((s) => s.stack)
  const focusId = useStore((s) => s.focusId)
  const focusPerturbation = useStore((s) => s.focusPerturbation)
  const toggleOn = useStore((s) => s.togglePerturbationOn)
  const remove = useStore((s) => s.removePerturbation)
  const clear = useStore((s) => s.clearStack)

  if (!stack.length) {
    return (
      <div className="tray tray--empty">
        <span className="tray__label">Stack</span>
        <span className="tray__hint">Nothing applied — this is the healthy control</span>
      </div>
    )
  }

  return (
    <div className="tray">
      <span className="tray__label">Stack</span>
      <div className="tray__chips">
        {stack.map(({ id, on }) => {
          const p = PERTURBATION_BY_ID[id]
          if (!p) return null
          return (
            <span
              key={id}
              className={`pchip ${on ? '' : 'is-off'} ${focusId === id ? 'is-focus' : ''}`}
              style={{ '--tint': p.color }}
            >
              <button
                className="pchip__toggle"
                onClick={() => toggleOn(id)}
                title={on ? 'Mute — keeps it in the stack' : 'Unmute'}
                aria-pressed={on}
              >
                <Icon name={p.icon} size={13} />
              </button>
              <button className="pchip__name" onClick={() => focusPerturbation(id)} title="Show details">
                {p.label}
              </button>
              <button className="pchip__x" onClick={() => remove(id)} aria-label={`Remove ${p.label}`}>
                <Icon name="cross" size={10} />
              </button>
            </span>
          )
        })}
      </div>
      <button className="ctrl ctrl--tiny tray__clear" onClick={clear}>Clear</button>
    </div>
  )
}

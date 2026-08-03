import { useMemo } from 'react'
import { PERTURBATION_BY_ID } from '../data/perturbations'
import { intensityAt, adaptiveIntensityAt, sampleMeter } from '../engine/resolver'
import { METERS } from '../data/atlas'
import { useStore, SPAN } from '../store'
import { useResolved } from '../engine/useResolved'

// The second axis. The step scrubber walks the arrows of a journey; this one
// walks the clock, and it is what turns a set of static diffs into a story with
// a beginning and an end.
//
// The hours ⇄ weeks toggle only appears when something in the stack actually has
// two timescales. It is the single clearest teaching moment in the feature: on
// the hours track an SSRI is a spike at t=0 and nothing else happens; on the
// weeks track the spike is invisible and the slow curve is the whole picture.

const SAMPLES = 64

function formatHours(minutes) {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (!h) return `${m} min`
  return m ? `${h}h ${String(m).padStart(2, '0')}m` : `${h}h`
}

function formatDays(days) {
  const d = Math.round(days)
  if (d < 14) return `${d} ${d === 1 ? 'day' : 'days'}`
  return `week ${Math.round(d / 7)}`
}

// Intensity bands, drawn from the same curve functions the meters use — so if
// the curve is wrong the band is wrong in the same way, and it shows.
function Band({ perturbation, track }) {
  const points = useMemo(() => {
    const pts = []
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES
      // On the weeks track the fast curve is still drawn — it collapses into a
      // spike against t=0, which is exactly the honest picture of a drug that
      // acts in hours and is felt over weeks.
      const v = track === 'weeks'
        ? Math.max(
            adaptiveIntensityAt(perturbation, t * SPAN.days),
            intensityAt(perturbation, t * SPAN.days * 1440),
          )
        : intensityAt(perturbation, t * SPAN.minutes)
      pts.push(`${(t * 100).toFixed(2)},${(100 - v * 100).toFixed(2)}`)
    }
    return `0,100 ${pts.join(' ')} 100,100`
  }, [perturbation, track])

  return (
    <polygon
      points={points}
      fill={perturbation.color}
      fillOpacity="0.2"
      stroke={perturbation.color}
      strokeOpacity="0.75"
      strokeWidth="0.7"
      vectorEffect="non-scaling-stroke"
    />
  )
}

// The focused meter's own trace across the axis. This is the crash, drawn: it is
// not a stored shape, it is `resolve()` called sixty times.
function MeterTrace({ meterId, track }) {
  const journey = useStore((s) => s.journey())
  const stack = useStore((s) => s.stack)
  const stepIndex = useStore((s) => s.stepIndex)
  const meter = METERS.find((m) => m.id === meterId)

  const path = useMemo(() => {
    const values = sampleMeter(journey, stack, meterId, { ...SPAN, track }, stepIndex, SAMPLES)
    return values
      .map((v, i) => `${i ? 'L' : 'M'}${((i / SAMPLES) * 100).toFixed(2)},${(100 - v).toFixed(2)}`)
      .join(' ')
  }, [journey, stack, meterId, track, stepIndex])

  return <path d={path} fill="none" stroke={meter?.color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
}

export default function TimeScrubber() {
  const stack = useStore((s) => s.stack)
  const track = useStore((s) => s.track)
  const minutes = useStore((s) => s.timeMinutes)
  const days = useStore((s) => s.timeDays)
  const autoScrub = useStore((s) => s.autoScrub)
  const focusMeter = useStore((s) => s.focusMeter)
  const setTrack = useStore((s) => s.setTrack)
  const setTimeMinutes = useStore((s) => s.setTimeMinutes)
  const setTimeDays = useStore((s) => s.setTimeDays)
  const startAutoScrub = useStore((s) => s.startAutoScrub)
  const stopAutoScrub = useStore((s) => s.stopAutoScrub)
  const resolved = useResolved()

  const active = stack.filter((e) => e.on).map((e) => PERTURBATION_BY_ID[e.id]).filter(Boolean)
  const transient = active.filter((p) => !p.profile?.persistent)
  const hasAdaptive = active.some((p) => p.profile?.adaptive)

  const cursor = track === 'weeks' ? days / SPAN.days : minutes / SPAN.minutes
  const readout = track === 'weeks' ? formatDays(days) : formatHours(minutes)

  return (
    <div className="tscrub">
      <div className="tscrub__head">
        <span className="tscrub__title">
          Time · <strong>{readout}</strong>
        </span>

        {hasAdaptive && (
          <div className="tscrub__track">
            {['hours', 'weeks'].map((t) => (
              <button
                key={t}
                className={`ctrl ctrl--tiny ${track === t ? 'is-active' : ''}`}
                onClick={() => setTrack(t)}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div className="tscrub__meter">
          {METERS.map((m) => (
            <button
              key={m.id}
              className={`tscrub__dot ${focusMeter === m.id ? 'is-active' : ''}`}
              style={{ '--tint': m.color }}
              onClick={() => useStore.getState().setFocusMeter(m.id)}
              title={m.label}
              aria-label={m.label}
            />
          ))}
        </div>

        <button
          className={`ctrl ctrl--tiny ${autoScrub ? 'is-active' : ''}`}
          onClick={() => (autoScrub ? stopAutoScrub() : startAutoScrub())}
        >
          {autoScrub ? 'Stop' : 'Play across time'}
        </button>
      </div>

      <div className="tscrub__plot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.16)" strokeWidth="0.5" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
          {transient.map((p) => <Band key={p.id} perturbation={p} track={track} />)}
          <MeterTrace meterId={focusMeter} track={track} />
        </svg>
        <span className="tscrub__cursor" style={{ left: `${cursor * 100}%` }} />
        <input
          className="tscrub__range"
          type="range"
          min={0}
          max={1000}
          value={Math.round(cursor * 1000)}
          onChange={(e) => {
            const t = Number(e.target.value) / 1000
            if (track === 'weeks') setTimeDays(t * SPAN.days)
            else setTimeMinutes(t * SPAN.minutes)
          }}
          aria-label="Time cursor"
        />
      </div>

      <div className="tscrub__legend">
        {transient.map((p) => {
          const i = resolved.intensities[p.id]
          return (
            <span key={p.id} className="tscrub__key" style={{ '--tint': p.color }}>
              <span className="tscrub__swatch" />
              {p.label} {Math.round((track === 'weeks' && p.profile?.adaptive ? i?.slow : i?.fast) * 100 || 0)}%
            </span>
          )
        })}
        {!transient.length && (
          <span className="tscrub__key tscrub__key--muted">
            Everything applied is persistent — there is no curve to scrub. Add a state or an
            intervention to get a time axis.
          </span>
        )}
      </div>
    </div>
  )
}

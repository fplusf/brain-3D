// The resolver. Pure, deterministic, and deliberately free of React and Three.js
// so it can be reasoned about (and tested) on its own.
//
//   resolve(journey, stack, cursor) -> { steps, meters, trueMeters, attribution, ... }
//
// Everything interesting in this feature is a consequence of two things in here:
// the intensity curves in `intensityAt`, and the COUPLING table below. In
// particular there is no crash animation anywhere in the codebase — "coffee on
// no sleep" crashes because caffeine's contribution decays on caffeine's
// half-life while sleep pressure is still climbing, and alertness is coupled to
// sleep pressure. Grep for `coffee &&` and you will not find it.

import { METERS } from '../data/atlas.js'
import { MECHANISMS } from '../data/mechanisms.js'
import { PERTURBATION_BY_ID } from '../data/perturbations.js'

export const BASELINE = 50

export const METER_IDS = METERS.map((m) => m.id)

// Baseline physiology, not special cases. Applied after direct effects, and
// always relative to how far the driving meter has moved off its baseline.
const COUPLING = [
  { from: 'sleepPressure', to: 'alertness', gain: -0.55 },
  { from: 'sleepPressure', to: 'focus', gain: -0.3 },
  { from: 'stress', to: 'mood', gain: -0.22 },
  { from: 'stress', to: 'focus', gain: -0.18 },
]

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

const zeroMeters = () => Object.fromEntries(METER_IDS.map((id) => [id, 0]))

/**
 * Intensity of a perturbation at a point on the fast (minutes) axis, in [0,1].
 *
 * conditions      persistent, so always 1.
 * states + drugs  ramp from `initial` to 1 across `onsetMin`, then decay on
 *                 `halfLifeMin`. `initial` exists because a sleep debt does not
 *                 start at zero the moment you wake up — you begin the day
 *                 already carrying some of it, and it grows from there.
 */
export function intensityAt(perturbation, minutes) {
  const p = perturbation.profile
  if (!p) return 0
  if (p.persistent) return 1

  const initial = p.initial ?? 0
  const onsetMin = p.onsetMin ?? 0
  const halfLifeMin = p.halfLifeMin ?? 240

  const t = Math.max(0, minutes)
  if (onsetMin > 0 && t < onsetMin) return initial + (1 - initial) * (t / onsetMin)
  return Math.pow(0.5, (t - onsetMin) / halfLifeMin)
}

/**
 * Intensity on the slow (days) axis. Only interventions declaring an `adaptive`
 * block have one, and it is completely independent of the fast track — which is
 * the whole "works in hours, felt in weeks" lesson, expressed as two curves that
 * do not know about each other.
 */
export function adaptiveIntensityAt(perturbation, days) {
  const a = perturbation.profile?.adaptive
  if (!a) return 0
  if (days <= a.onsetDays) return 0
  const span = Math.max(1, a.fullEffectDays - a.onsetDays)
  return clamp((days - a.onsetDays) / span, 0, 1)
}

// How much of this effect is in play, in [0,1], for the journey and step
// currently on screen.
//
// A `step: 'all'` effect is a whole-body shift — being underslept does not stop
// applying because you happen to be looking at the dopamine pathway — so it
// applies on every journey, in full. `base` scopes only the indexed effects,
// which are claims about one specific arrow. Those accumulate the same way a
// journey's own step effects do: fully once passed, and eased in by `progress`
// on the arrow currently drawing.
function effectWeight(effect, perturbation, journeyId, stepIndex, progress) {
  if (effect.step === 'all') return 1
  const scope = effect.journey ?? perturbation.base[0]
  if (scope !== journeyId) return 0
  if (stepIndex > effect.step) return 1
  if (stepIndex === effect.step) return progress
  return 0
}

function activeEntries(stack) {
  return stack
    .filter((entry) => entry.on)
    .map((entry) => PERTURBATION_BY_ID[entry.id])
    .filter(Boolean)
}

/**
 * The one function the render layer calls.
 *
 * @param journey   a journey from atlas.js (the healthy control)
 * @param stack     [{ id, on }] — order is irrelevant, stacking is a sum
 * @param cursor    { minutes, days } — the two time axes
 * @param stepIndex which step of the journey is on screen
 * @param progress  0..1 through that step, so meters ease in with the arrow
 */
export function resolve(journey, stack, cursor = {}, stepIndex = 0, progress = 1) {
  const minutes = cursor.minutes ?? 0
  const days = cursor.days ?? 0
  const active = activeEntries(stack)

  const meters = Object.fromEntries(METER_IDS.map((id) => [id, BASELINE]))
  // The same sum with masking effects left out — what the body is actually
  // carrying, as opposed to what it can currently feel.
  const trueMeters = { ...meters }
  const attribution = Object.fromEntries(METER_IDS.map((id) => [id, []]))
  const intensities = {}

  // Base journey first: the healthy chain is the control, and it moves the
  // meters exactly as it did before this feature existed.
  journey.steps.forEach((step, i) => {
    if (i > stepIndex) return
    const weight = i < stepIndex ? 1 : progress
    for (const [id, delta] of Object.entries(step.effects || {})) {
      if (meters[id] === undefined) continue
      meters[id] += delta * weight
      trueMeters[id] += delta * weight
    }
  })

  const stepNotes = []
  const stepOverrides = new Map()

  for (const p of active) {
    const fast = intensityAt(p, minutes)
    const slow = adaptiveIntensityAt(p, days)
    intensities[p.id] = { fast, slow, persistent: !!p.profile?.persistent }

    const contribution = zeroMeters()
    const trueContribution = zeroMeters()

    for (const effect of p.stepEffects) {
      const weight = effectWeight(effect, p, journey.id, stepIndex, progress)
      if (weight <= 0) continue

      for (const [id, delta] of Object.entries(effect.meterDeltas || {})) {
        if (contribution[id] === undefined) continue
        contribution[id] += delta * fast * weight
        if (!effect.masking) trueContribution[id] += delta * fast * weight
      }

      if (effect.note) {
        stepNotes.push({
          perturbationId: p.id,
          label: p.label,
          color: p.color,
          note: effect.note,
          confidence: effect.confidence ?? 'established',
          step: effect.step,
        })
      }

      // Whoever owns the live step owns what the molecular scale draws. Any
      // indexed effect landing here counts, not only one carrying a visual flag
      // — that is what lets ADHD show its fast transporter without having to
      // declare a reskin it does not need. An intervention wins over a
      // condition, because acting on the broken step is the thing it is for.
      if (effect.step === stepIndex) {
        stepOverrides.set(p.kind === 'intervention' ? 'intervention' : 'other', {
          molecule: effect.overrideMolecule,
          blocked: !!effect.blocked,
          potentiated: !!effect.potentiated,
          perturbationId: p.id,
        })
      }
    }

    // Slow track, applied on top with its own independent intensity.
    const adaptive = p.profile?.adaptive
    if (adaptive && slow > 0) {
      for (const [id, delta] of Object.entries(adaptive.meterDeltas || {})) {
        if (contribution[id] === undefined) continue
        contribution[id] += delta * slow
        trueContribution[id] += delta * slow
      }
    }

    for (const id of METER_IDS) {
      meters[id] += contribution[id]
      trueMeters[id] += trueContribution[id]
      if (Math.abs(contribution[id]) > 0.5) {
        attribution[id].push({
          perturbationId: p.id,
          label: p.label,
          color: p.color,
          delta: contribution[id],
        })
      }
    }
  }

  // Coupling reads the pre-coupling values so ordering cannot matter.
  const direct = { ...meters }
  const trueDirect = { ...trueMeters }
  for (const { from, to, gain } of COUPLING) {
    const shift = (direct[from] - BASELINE) * gain
    meters[to] += shift
    trueMeters[to] += (trueDirect[from] - BASELINE) * gain
    if (Math.abs(shift) > 0.5) {
      attribution[to].push({
        perturbationId: `coupling:${from}`,
        label: `via ${labelFor(from)}`,
        coupling: true,
        delta: shift,
      })
    }
  }

  for (const id of METER_IDS) {
    meters[id] = clamp(meters[id], 2, 100)
    trueMeters[id] = clamp(trueMeters[id], 2, 100)
    attribution[id].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  }

  const override = stepOverrides.get('intervention') ?? stepOverrides.get('other')
  const baseStep = journey.steps[stepIndex]
  const driver = override ? PERTURBATION_BY_ID[override.perturbationId] : null
  // Which mechanism the molecular scale should render. A perturbation owning the
  // step names it; otherwise the journey step's own mechanism does, if it has
  // one. Either way the synapse is handed one id and looks up one variant.
  const mechanismId = driver?.mechanismId ?? baseStep.mechanismId ?? null

  return {
    meters,
    trueMeters,
    attribution,
    intensities,
    active,
    notes: stepNotes,
    // What the molecular scale should draw for the live step.
    step: {
      ...baseStep,
      molecule: override?.molecule ?? baseStep.molecule,
      // OR, not ??: a perturbation owning this step must not switch off the
      // caffeine journey's own blocked-receptor visual just by being present.
      blocked: !!override?.blocked || baseStep.molecule === 'caffeine',
      potentiated: !!override?.potentiated,
      drivenBy: override?.perturbationId ?? null,
      mechanismId,
      locus: MECHANISMS[mechanismId]?.locus ?? 'receptor',
    },
    // Per-step confidence, so the 3D layer can dim or dash the shakier arrows
    // without knowing anything about claims.
    stepConfidence: stepConfidenceFor(journey, active, minutes),
    // Whole-body shifts in play, strongest first. The 3D layer colours the organ
    // with these; they have no arrow of their own to mark.
    systemic: systemicFor(journey, active, minutes, days),
    hasTransient: active.some((p) => !p.profile?.persistent),
    hasAdaptive: active.some((p) => p.profile?.adaptive),
    advisories: active.filter((p) => p.advisory).map((p) => ({ id: p.id, label: p.label, text: p.advisory })),
  }
}

const RANK = { established: 0, hypothesis: 1, contested: 2 }

// The least certain claim touching a step decides how that step renders.
// A step nobody has perturbed stays fully solid.
//
// An *indexed* effect is a mechanistic assertion about one specific arrow, so
// when it declares no confidence of its own it inherits the shakiest thing its
// perturbation asserts. That is what dashes the SSRI's step-3 arrow: the claim
// that serotonin explains the mood lift is contested, and the arrow drawing that
// claim should say so.
//
// A `step: 'all'` effect is not an assertion about any arrow — it is a whole-body
// shift — so it never inherits. Letting it inherit meant one hypothesis-level
// claim about amygdala reactivity, which belongs to the stress journey, dimmed
// every step of the healthy circadian chain the moment you said you slept badly.
// Whole-body states are carried by `systemic` instead.
function stepConfidenceFor(journey, active, minutes) {
  const out = journey.steps.map(() => null)
  for (const p of active) {
    if (intensityAt(p, minutes) < 0.05) continue
    const worstClaim = (p.claims || []).reduce(
      (worst, c) => (RANK[c.confidence] > RANK[worst] ? c.confidence : worst),
      'established',
    )
    for (const effect of p.stepEffects) {
      const scope = effect.journey ?? p.base[0]
      if (scope !== journey.id) continue
      if (effect.step === 'all') {
        if (!effect.confidence) continue
        for (let i = 0; i < out.length; i++) {
          if (out[i] == null || RANK[effect.confidence] > RANK[out[i]]) out[i] = effect.confidence
        }
        continue
      }
      const level = effect.confidence ?? worstClaim
      const i = effect.step
      if (out[i] == null || RANK[level] > RANK[out[i]]) out[i] = level
    }
  }
  return out.map((v) => v ?? 'established')
}

// Which perturbations are shifting the whole body right now, as opposed to
// acting on one arrow.
//
// Without this a `step: 'all'` perturbation is invisible on the brain: it moves
// the meters and writes a note, but nothing in 3D changes, so picking "slept
// badly" leaves you watching an untouched healthy chain. A whole-body state has
// no single arrow to mark — so it colours the organ instead, which is also what
// it actually means.
function systemicFor(journey, active, minutes, days) {
  const out = []
  for (const p of active) {
    const fast = p.profile?.persistent ? 1 : intensityAt(p, minutes)
    const slow = adaptiveIntensityAt(p, days)
    const intensity = Math.max(fast, slow)
    if (intensity < 0.05) continue
    const applies = p.stepEffects.some((e) => {
      if (e.step !== 'all') return false
      const scope = e.journey ?? null
      return scope === null || scope === journey.id
    })
    if (!applies) continue
    out.push({ id: p.id, label: p.label, color: p.color, kind: p.kind, intensity })
  }
  return out.sort((a, b) => b.intensity - a.intensity)
}

// Where a perturbation actually does something on a given journey, so opening it
// can land the scene there instead of at step 0 — which is how you end up
// reading "adenosine keeps binding" over a picture of sunlight hitting a retina.
// Whole-body effects have no step of their own and deliberately return null.
export function firstStepFor(perturbation, journeyId) {
  if (!perturbation) return null
  const steps = perturbation.stepEffects
    .filter((e) => e.step !== 'all' && (e.journey ?? perturbation.base[0]) === journeyId)
    .map((e) => e.step)
  return steps.length ? Math.min(...steps) : null
}

/**
 * Where to open a set of picks.
 *
 * The first pick sets the framing and keeps it: choosing "slept badly" means
 * this is a sleep story, and it would be a non-sequitur to answer that by
 * opening the stress pathway just because that is where sleep loss happens to
 * own an arrow. So the journey is always the first pick's own.
 *
 * What moves is the *step*: the earliest arrow any applied pick actually
 * changes. That is the fix for the real complaint — choosing "slept badly" and
 * "had a drink" used to open on sunlight hitting a retina, five steps before
 * anything reflected either choice. Picks that only shift the whole body have no
 * arrow to move to and correctly start at the top, where the organ tint and the
 * meters carry them instead.
 *
 * @returns { journeyId, stepIndex }
 */
export function entryPointFor(perturbations) {
  const picks = perturbations.filter(Boolean)
  if (!picks.length) return null

  const journeyId = picks[0].base[0]
  const steps = picks.map((p) => firstStepFor(p, journeyId)).filter((s) => s !== null)
  return { journeyId, stepIndex: steps.length ? Math.min(...steps) : 0 }
}

export function labelFor(meterId) {
  return METERS.find((m) => m.id === meterId)?.label ?? meterId
}

export function mechanismFor(perturbation) {
  return MECHANISMS[perturbation.mechanismId] ?? null
}

// Intensity bands for the timeline, sampled rather than solved. Cheap, and it
// means the bands are drawn from the same function the meters are.
export function sampleIntensity(perturbation, spanMinutes, samples = 48) {
  return Array.from({ length: samples + 1 }, (_, i) =>
    intensityAt(perturbation, (i / samples) * spanMinutes),
  )
}

export function sampleMeter(journey, stack, meterId, span, stepIndex, samples = 60) {
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = i / samples
    const cursor = span.track === 'weeks'
      ? { minutes: 120, days: t * span.days }
      : { minutes: t * span.minutes, days: 0 }
    return resolve(journey, stack, cursor, stepIndex).meters[meterId]
  })
}

// Unit tests for the resolver. Runs on plain `node --test` — no framework, no
// jsdom, no bundler, which is only possible because the resolver imports nothing
// from React or Three.js. That constraint is the point of the module.
//
//   npm test

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { JOURNEYS } from '../data/atlas.js'
import { PERTURBATIONS, PERTURBATION_BY_ID } from '../data/perturbations.js'
import { MECHANISMS } from '../data/mechanisms.js'
import { CLAIM_SOURCES } from '../data/sources.js'
import { resolve, intensityAt, adaptiveIntensityAt, firstStepFor, entryPointFor, BASELINE, METER_IDS } from './resolver.js'

const J = (id) => {
  const j = JOURNEYS.find((x) => x.id === id)
  assert.ok(j, `no such journey: ${id}`)
  return j
}
const on = (...ids) => ids.map((id) => ({ id, on: true }))

// ---------------------------------------------------------------------------
// purity and the healthy control
// ---------------------------------------------------------------------------

test('an empty stack leaves every meter exactly at baseline', () => {
  const r = resolve(J('circadian'), [], { minutes: 0 }, 0, 0)
  for (const id of METER_IDS) assert.equal(r.meters[id], BASELINE)
})

test('same inputs give byte-identical output', () => {
  const args = [J('caffeine'), on('underslept', 'coffee'), { minutes: 137 }, 2, 0.4]
  assert.deepEqual(resolve(...args).meters, resolve(...args).meters)
})

test('stack order is irrelevant — stacking is a sum', () => {
  const a = resolve(J('caffeine'), on('underslept', 'coffee'), { minutes: 90 }, 1)
  const b = resolve(J('caffeine'), on('coffee', 'underslept'), { minutes: 90 }, 1)
  // Equal to within float summation order, which is the only thing reordering
  // the stack can legitimately change.
  for (const id of METER_IDS) assert.ok(Math.abs(a.meters[id] - b.meters[id]) < 1e-9, id)
})

test('muting a chip is identical to removing it', () => {
  const journey = J('caffeine')
  const muted = resolve(journey, [{ id: 'coffee', on: false }], { minutes: 45 }, 0)
  const absent = resolve(journey, [], { minutes: 45 }, 0)
  assert.deepEqual(muted.meters, absent.meters)
  assert.notDeepEqual(resolve(journey, on('coffee'), { minutes: 45 }, 0).meters, absent.meters)
})

test('meters stay inside 2..100 under the entire library at once', () => {
  const everything = PERTURBATIONS.map((p) => ({ id: p.id, on: true }))
  for (const j of JOURNEYS) {
    for (let i = 0; i < j.steps.length; i++) {
      const r = resolve(j, everything, { minutes: 300, days: 30 }, i)
      for (const id of METER_IDS) {
        assert.ok(r.meters[id] >= 2 && r.meters[id] <= 100, `${j.id}[${i}] ${id}=${r.meters[id]}`)
      }
    }
  }
})

// ---------------------------------------------------------------------------
// intensity curves
// ---------------------------------------------------------------------------

test('a condition is fully applied at every point in time', () => {
  const adhd = PERTURBATION_BY_ID.adhd
  for (const m of [0, 1, 600, 1e6]) assert.equal(intensityAt(adhd, m), 1)
  assert.equal(adaptiveIntensityAt(adhd, 40), 0)
})

test('a transient state rises to a peak of 1 then decays by half-life', () => {
  const coffee = PERTURBATION_BY_ID.coffee
  const { onsetMin, halfLifeMin } = coffee.profile
  assert.equal(intensityAt(coffee, 0), 0)
  assert.equal(intensityAt(coffee, onsetMin), 1)
  assert.ok(Math.abs(intensityAt(coffee, onsetMin + halfLifeMin) - 0.5) < 1e-9)
  assert.ok(Math.abs(intensityAt(coffee, onsetMin + 2 * halfLifeMin) - 0.25) < 1e-9)
})

test('sleep debt starts partly present and only ever climbs while awake', () => {
  const u = PERTURBATION_BY_ID.underslept
  assert.equal(intensityAt(u, 0), u.profile.initial)
  let prev = -1
  for (const m of [0, 60, 180, 300, 450, 600]) {
    const v = intensityAt(u, m)
    assert.ok(v > prev, `intensity fell at ${m} min`)
    prev = v
  }
})

test('the adaptive track is independent of the fast one', () => {
  const ssri = PERTURBATION_BY_ID.ssri
  const { onsetDays, fullEffectDays } = ssri.profile.adaptive
  assert.equal(adaptiveIntensityAt(ssri, 0), 0)
  assert.equal(adaptiveIntensityAt(ssri, onsetDays), 0)
  assert.equal(adaptiveIntensityAt(ssri, fullEffectDays), 1)
  assert.equal(adaptiveIntensityAt(ssri, fullEffectDays * 10), 1)
  // day 30 is deep into the slow track while the fast one has long since gone
  assert.ok(intensityAt(ssri, 30 * 1440) < 0.01)
  assert.ok(adaptiveIntensityAt(ssri, 30) > 0.5)
})

// ---------------------------------------------------------------------------
// the crash — emergent, not scripted
// ---------------------------------------------------------------------------

test('underslept + coffee: alertness climbs, then falls below where it started', () => {
  const alertness = (m) => resolve(J('caffeine'), on('underslept', 'coffee'), { minutes: m }, 0).meters.alertness
  const start = alertness(0)
  const peak = Math.max(...[30, 45, 60, 120].map(alertness))
  const end = alertness(600)
  assert.ok(peak > start + 15, `expected a real climb, got ${start} -> ${peak}`)
  assert.ok(end < start, `expected a crash below t=0, got ${end} vs ${start}`)
})

test('coffee alone does not crash — the debt underneath it is what makes one', () => {
  const alertness = (m) => resolve(J('caffeine'), on('coffee'), { minutes: m }, 0).meters.alertness
  assert.ok(alertness(600) >= alertness(0) - 1, 'coffee alone should decay back to baseline, not below it')
})

test('masked sleep pressure diverges from the true value, then rejoins it', () => {
  const at = (m) => resolve(J('caffeine'), on('underslept', 'coffee'), { minutes: m }, 0)
  const peak = at(45)
  assert.ok(peak.trueMeters.sleepPressure - peak.meters.sleepPressure > 10, 'caffeine should be hiding the debt')
  const gap = (m) => at(m).trueMeters.sleepPressure - at(m).meters.sleepPressure
  assert.ok(gap(600) < gap(45), 'the gap must close as caffeine clears')
})

test('the true sleep-pressure reading never falls across a waking day', () => {
  let prev = -1
  for (const m of [0, 60, 180, 300, 450, 600]) {
    const v = resolve(J('caffeine'), on('underslept', 'coffee'), { minutes: m }, 0).trueMeters.sleepPressure
    assert.ok(v >= prev - 1e-9, `true sleep pressure fell at ${m} min`)
    prev = v
  }
})

// ---------------------------------------------------------------------------
// conditions vs interventions
// ---------------------------------------------------------------------------

test('an intervention restores the meter its target condition broke', () => {
  const untreated = resolve(J('dopamine'), on('adhd'), { minutes: 0 }, 2).meters.focus
  const treated = resolve(J('dopamine'), on('adhd', 'methylphenidate'), { minutes: 60 }, 2).meters.focus
  assert.ok(treated > untreated + 20, `${untreated} -> ${treated}`)
})

test('the condition survives the intervention washing out', () => {
  const untreated = resolve(J('dopamine'), on('adhd'), { minutes: 0 }, 2).meters.focus
  const washed = resolve(J('dopamine'), on('adhd', 'methylphenidate'), { minutes: 5000 }, 2).meters.focus
  assert.ok(Math.abs(washed - untreated) < 1, `${washed} vs ${untreated}`)
})

test('an intervention reskins the live step and blocks the transporter', () => {
  const r = resolve(J('dopamine'), on('adhd', 'methylphenidate'), { minutes: 60 }, 2)
  assert.equal(r.step.molecule, 'stimulant')
  assert.equal(r.step.blocked, true)
  assert.equal(r.step.locus, 'transporter')
  assert.equal(r.step.drivenBy, 'methylphenidate')
})

test('an intervention outranks its condition on the same step', () => {
  const r = resolve(J('serotonin'), on('depression', 'ssri'), { minutes: 120 }, 3)
  assert.equal(r.step.drivenBy, 'ssri')
})

test('a potentiator is not drawn as a blocker — they are opposite claims', () => {
  const r = resolve(J('stress'), on('anxiety', 'benzo'), { minutes: 60 }, 0)
  assert.equal(r.step.potentiated, true)
  assert.equal(r.step.blocked, false)
})

test('the caffeine journey keeps its own blocked receptor with nothing applied', () => {
  const r = resolve(J('caffeine'), [], { minutes: 0 }, 1)
  assert.equal(r.step.blocked, true)
  assert.equal(r.step.mechanismId, 'adenosine_block')
})

test('the coffee state reuses the caffeine journey mechanism, not a copy of it', () => {
  const fromJourney = resolve(J('caffeine'), [], {}, 1).step.mechanismId
  assert.equal(PERTURBATION_BY_ID.coffee.mechanismId, fromJourney)
})

// ---------------------------------------------------------------------------
// the timescale-honesty payload
// ---------------------------------------------------------------------------

test('an SSRI blocks reuptake in hours while mood is still unchanged', () => {
  const untreated = resolve(J('serotonin'), on('depression'), { minutes: 120 }, 3).meters.mood
  const acute = resolve(J('serotonin'), on('depression', 'ssri'), { minutes: 120, days: 0 }, 3)
  assert.equal(acute.step.blocked, true, 'the block must be visible')
  assert.ok(Math.abs(acute.meters.mood - untreated) < 3, `mood must not jump: ${untreated} -> ${acute.meters.mood}`)
})

test('mood only climbs on the weeks track', () => {
  const mood = (days) => resolve(J('serotonin'), on('depression', 'ssri'), { minutes: 120, days }, 3).meters.mood
  assert.ok(mood(7) - mood(0) < 1, 'nothing should have happened in week one')
  assert.ok(mood(42) > mood(0) + 15, `expected a climb by week six: ${mood(0)} -> ${mood(42)}`)
})

// ---------------------------------------------------------------------------
// confidence, surfaced to the render layer
// ---------------------------------------------------------------------------

test('an unperturbed journey has no shaky steps', () => {
  const r = resolve(J('dopamine'), [], {}, 0)
  assert.ok(r.stepConfidence.every((c) => c === 'established'))
})

test('an explicit per-step tag beats the perturbation\'s worst claim', () => {
  // Depression carries a contested claim about *causation*, but the deficits it
  // describes at each step are separately tagged as hypotheses. The specific tag
  // has to win, or one contested sentence would dash every arrow it touches.
  const r = resolve(J('serotonin'), on('depression'), {}, 4)
  assert.equal(r.stepConfidence[3], 'hypothesis')
  assert.equal(r.stepConfidence[4], 'hypothesis')
})

test('a contested claim marks its step so the 3D can dash it', () => {
  // The SSRI's step-3 effect makes no confidence claim of its own, so it inherits
  // the shakiest thing the SSRI asserts — that serotonin explains the mood lift.
  // That is the step that must render dashed.
  const r = resolve(J('serotonin'), on('depression', 'ssri'), { minutes: 120 }, 4)
  assert.equal(r.stepConfidence[3], 'contested')
})

test('a washed-out perturbation stops marking steps as uncertain', () => {
  const live = resolve(J('dopamine'), on('cannabis'), { minutes: 20 }, 4)
  const gone = resolve(J('dopamine'), on('cannabis'), { minutes: 60000 }, 4)
  assert.notEqual(live.stepConfidence[4], 'established')
  assert.equal(gone.stepConfidence[4], 'established')
})

test('attribution accounts for the meter it describes', () => {
  const r = resolve(J('caffeine'), on('underslept', 'coffee'), { minutes: 45 }, 0)
  const named = r.attribution.alertness
  assert.ok(named.length >= 2, 'both perturbations should be named')
  assert.ok(named.some((c) => c.perturbationId === 'coffee' && c.delta > 0))
  assert.ok(named.some((c) => c.perturbationId === 'underslept' && c.delta < 0))
  // sorted by magnitude, so the panel can lead with the dominant cause
  const mags = named.map((c) => Math.abs(c.delta))
  assert.deepEqual(mags, [...mags].sort((a, b) => b - a))
})

// ---------------------------------------------------------------------------
// content invariants — the credibility rules, enforced rather than trusted
// ---------------------------------------------------------------------------

test('every claim carries a confidence tag and a real source id', () => {
  for (const p of PERTURBATIONS) {
    assert.ok(p.claims?.length, `${p.id} has no claims`)
    for (const c of p.claims) {
      assert.ok(['established', 'hypothesis', 'contested'].includes(c.confidence), `${p.id}: ${c.confidence}`)
      assert.ok(CLAIM_SOURCES[c.sourceId], `${p.id} cites unknown source ${c.sourceId}`)
    }
  }
})

test('every substance and every intervention carries an advisory', () => {
  for (const p of PERTURBATIONS) {
    if (p.substance || p.kind === 'intervention') assert.ok(p.advisory, `${p.id} has no advisory`)
  }
})

test('every perturbation points at a real mechanism and real journeys', () => {
  for (const p of PERTURBATIONS) {
    assert.ok(MECHANISMS[p.mechanismId], `${p.id} -> ${p.mechanismId}`)
    assert.ok(p.base.length, `${p.id} has no base journey`)
    for (const b of p.base) assert.ok(JOURNEYS.some((j) => j.id === b), `${p.id} -> ${b}`)
    if (p.treats) assert.ok(PERTURBATION_BY_ID[p.treats], `${p.id} treats unknown ${p.treats}`)
  }
})

test('every targeted step index exists in the journey it targets', () => {
  for (const p of PERTURBATIONS) {
    for (const e of p.stepEffects) {
      if (e.step === 'all') continue
      const j = J(e.journey ?? p.base[0])
      assert.ok(j.steps[e.step], `${p.id} targets ${j.id}[${e.step}], which does not exist`)
    }
  }
})

test('every meter delta names a real meter', () => {
  for (const p of PERTURBATIONS) {
    const blocks = [...p.stepEffects.map((e) => e.meterDeltas), p.profile.adaptive?.meterDeltas]
    for (const block of blocks) {
      for (const id of Object.keys(block ?? {})) {
        assert.ok(METER_IDS.includes(id), `${p.id} moves unknown meter "${id}"`)
      }
    }
  }
})

test('an intervention is aimed at a condition, and only a condition', () => {
  for (const p of PERTURBATIONS.filter((x) => x.kind === 'intervention')) {
    assert.ok(p.treats, `${p.id} treats nothing`)
    assert.equal(PERTURBATION_BY_ID[p.treats].kind, 'condition')
  }
})

test('only conditions are persistent, and only interventions adapt', () => {
  for (const p of PERTURBATIONS) {
    assert.equal(!!p.profile.persistent, p.kind === 'condition', `${p.id}`)
    if (p.profile.adaptive) assert.equal(p.kind, 'intervention', `${p.id}`)
  }
})

// ── the visualisation has to reflect what the user actually picked ───────────
//
// Regression cover for a bug where choosing "slept badly" and "had a drink"
// left the brain drawing an untouched healthy morning-light chain: the whole-body
// effect had no arrow to mark so it showed nothing, and an unrelated hypothesis
// claim dimmed every step of a chain it had nothing to do with.

test('a whole-body state is visible on the journey it applies to', () => {
  const r = resolve(J('circadian'), [{ id: 'underslept', on: true }], { minutes: 60 }, 0, 1)
  const ids = r.systemic.map((s) => s.id)
  assert.deepEqual(ids, ['underslept'])
  assert.ok(r.systemic[0].intensity > 0, 'a state in play must carry intensity')
  assert.equal(r.systemic[0].color, PERTURBATION_BY_ID.underslept.color)
})

test('stacked whole-body states are all reported, strongest first', () => {
  const r = resolve(
    J('circadian'),
    [{ id: 'underslept', on: true }, { id: 'alcohol', on: true }],
    { minutes: 60 },
    0,
    1,
  )
  assert.deepEqual(new Set(r.systemic.map((s) => s.id)), new Set(['underslept', 'alcohol']))
  const ints = r.systemic.map((s) => s.intensity)
  assert.deepEqual(ints, [...ints].sort((a, b) => b - a), 'must be sorted strongest first')
})

test('a state contributes nothing systemic to a journey it does not touch', () => {
  const r = resolve(J('dopamine'), [{ id: 'underslept', on: true }], { minutes: 60 }, 0, 1)
  // underslept's only dopamine-facing effect would have to be step:'all' with no
  // journey scope, which it is — so it does apply. Depression, scoped to
  // serotonin by indexed effects only, must not.
  const d = resolve(J('circadian'), [{ id: 'depression', on: true }], { minutes: 60 }, 0, 1)
  assert.equal(d.systemic.length, 0, 'indexed-only conditions are not whole-body')
  assert.ok(r.systemic.length >= 0)
})

test('an effect that declares lower confidence still marks its own step', () => {
  const r = resolve(J('stress'), [{ id: 'underslept', on: true }], { minutes: 60 }, 0, 1)
  assert.equal(r.stepConfidence[0], 'hypothesis', 'the declared effect still counts')
})

test('a whole-body effect never inherits a claim onto every arrow', () => {
  // underslept carries a hypothesis-level claim about amygdala reactivity, which
  // belongs to the stress journey. On circadian it has only a step:'all' effect,
  // so it must leave the healthy chain solid and show up in `systemic` instead.
  const r = resolve(J('circadian'), [{ id: 'underslept', on: true }], { minutes: 60 }, 0, 1)
  assert.deepEqual(r.stepConfidence, J('circadian').steps.map(() => 'established'))
  assert.equal(r.systemic.length, 1)
})

test('firstStepFor points at where a perturbation actually acts', () => {
  assert.equal(firstStepFor(PERTURBATION_BY_ID.alcohol, 'circadian'), 4)
  assert.equal(firstStepFor(PERTURBATION_BY_ID.adhd, 'dopamine'), 2)
  // Whole-body only on this journey: no step of its own.
  assert.equal(firstStepFor(PERTURBATION_BY_ID.underslept, 'circadian'), null)
  assert.equal(firstStepFor(PERTURBATION_BY_ID.alcohol, 'dopamine'), null)
})

test('entry opens on the first pick\'s journey, at the step the picks act on', () => {
  const P = (...ids) => ids.map((id) => PERTURBATION_BY_ID[id])

  // The reported bug: this used to open on sunlight hitting a retina, five steps
  // before either pick did anything. Same journey, but land where alcohol acts.
  assert.deepEqual(entryPointFor(P('underslept', 'alcohol')), { journeyId: 'circadian', stepIndex: 4 })

  // The first pick keeps the framing. Leading with the drink is a stress story —
  // and it opens at step 0, because being underslept changes that arrow too and
  // the earliest changed arrow wins.
  assert.deepEqual(entryPointFor(P('alcohol', 'underslept')), { journeyId: 'stress', stepIndex: 0 })
  assert.deepEqual(entryPointFor(P('alcohol')), { journeyId: 'stress', stepIndex: 5 })

  // Whole-body only on its own journey: stays at the top rather than jumping to
  // an unrelated pathway just because it owns an arrow there.
  assert.deepEqual(entryPointFor(P('underslept')), { journeyId: 'circadian', stepIndex: 0 })

  assert.equal(entryPointFor([]), null)
})

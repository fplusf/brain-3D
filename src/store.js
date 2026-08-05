import { create } from 'zustand'
import { JOURNEYS } from './data/atlas'
import { PERTURBATION_BY_ID } from './data/perturbations'
import { resolve, firstStepFor, entryPointFor } from './engine/resolver'

// The two time axes. Ten hours is enough to watch a coffee rise and clear on top
// of a sleep debt that is still growing; eight weeks is enough to watch an SSRI's
// slow track arrive long after its fast one.
export const SPAN = { minutes: 600, days: 56 }

// How long the signal holds at each destination before setting off again.
export const DWELL = 1

export const useStore = create((set, get) => ({
  journeyId: JOURNEYS[0].id,
  stepIndex: 0,
  progress: 0,
  playing: true,
  speed: 1,
  selectedNode: null,
  hoveredNode: null,
  // Seconds already spent held at the current step's destination. The signal
  // arrives, waits a beat while the camera swings round to the next hop, then
  // goes — so each arrival reads as an arrival rather than a corner taken at
  // speed. Scaled by `speed`, so 2x playback halves the wait.
  dwell: 0,

  // ---- perturbation layer -------------------------------------------------
  // The stack is the whole state of "what is applied". Order is irrelevant —
  // stacking is a sum in the resolver, not a pipeline.
  stack: [],
  focusId: null,        // which perturbation the right panel is expanded on
  entryOpen: true,      // the "how's your brain right now" front door
  timeMode: false,      // is the time axis in play, or plain step scrubbing
  // The bottom panel starts closed. It overlays the brain, and the brain is the
  // product — the controls are one click away rather than always in the way.
  dockOpen: false,
  track: 'hours',       // 'hours' | 'weeks'
  timeMinutes: 0,
  timeDays: 0,
  autoScrub: false,     // the crash reveal, driven from the render loop
  focusMeter: 'alertness',
  // Bumped to ask the camera rig to drop the user's pan and zoom. A counter
  // rather than a boolean, so repeated presses each register.
  recenterNonce: 0,

  // 'brain' is the whole-organ view; 'synapse' drops to the molecular machinery
  // behind the current step. One continuous world, two scales.
  scale: 'brain',
  follow: true,
  notesOpen: false,
  // Written by the molecular view only when the phase index actually changes,
  // so the panel can highlight the live step without re-rendering every frame.
  synapsePhase: 0,
  setSynapsePhase: (i) => {
    if (get().synapsePhase !== i) set({ synapsePhase: i })
  },

  journey: () => JOURNEYS.find((j) => j.id === get().journeyId),
  step: () => {
    const j = get().journey()
    return j.steps[get().stepIndex]
  },

  // The single read the render layer makes. Everything on screen — meters,
  // molecule, blocked receptors, per-step confidence — comes out of here.
  resolved: () => {
    const s = get()
    return resolve(
      s.journey(),
      s.stack,
      { minutes: s.timeMinutes, days: s.timeDays },
      s.stepIndex,
      s.progress,
    )
  },

  selectJourney: (id) =>
    set({ journeyId: id, stepIndex: 0, progress: 0, playing: true, selectedNode: null, focusId: null }),

  // ---- stack --------------------------------------------------------------
  addPerturbation: (id) =>
    set((s) => (s.stack.some((e) => e.id === id)
      ? { stack: s.stack.map((e) => (e.id === id ? { ...e, on: true } : e)) }
      : { stack: [...s.stack, { id, on: true }] })),

  removePerturbation: (id) =>
    set((s) => ({
      stack: s.stack.filter((e) => e.id !== id),
      focusId: s.focusId === id ? null : s.focusId,
    })),

  togglePerturbationOn: (id) =>
    set((s) => ({ stack: s.stack.map((e) => (e.id === id ? { ...e, on: !e.on } : e)) })),

  clearStack: () => set({ stack: [], focusId: null, timeMode: false, autoScrub: false }),

  // Picking something in the left panel does three things at once: applies it,
  // navigates to the journey it modifies, and opens its detail on the right.
  selectPerturbation: (id) => {
    const p = PERTURBATION_BY_ID[id]
    if (!p) return
    // An intervention with no condition to act on has nothing to show, so it
    // brings its target along rather than presenting a dead end.
    if (p.treats && !get().stack.some((e) => e.id === p.treats)) {
      get().addPerturbation(p.treats)
    }
    get().addPerturbation(id)
    const transient = !p.profile?.persistent
    set((s) => ({
      journeyId: p.base[0],
      // Land on the arrow this thing actually changes. Opening "had a drink" at
      // step 0 put the user in front of sunlight hitting a retina while the panel
      // explained GABA — the scene has to agree with the text next to it.
      // Whole-body states have no such arrow and correctly start at the top.
      stepIndex: firstStepFor(p, p.base[0]) ?? 0,
      progress: 0,
      playing: true,
      selectedNode: null,
      focusId: id,
      // A state you just added should be somewhere it is actually doing something,
      // not at t=0 where a slow-onset one has barely started. But jumping all the
      // way to its peak is wrong too: sleep debt peaks at 15h, which is off the
      // end of the axis and would land the user on a coffee that had already
      // worn off. So: only advance for things that start at zero, only as far as
      // their onset, and never past the axis.
      timeMinutes: transient
        ? Math.min(SPAN.minutes, Math.max(s.timeMinutes, p.profile?.initial ? 0 : Math.min(p.profile?.onsetMin ?? 0, 120)))
        : s.timeMinutes,
      track: p.profile?.adaptive ? 'weeks' : s.track,
    }))
  },

  setFocus: (focusId) => set({ focusId }),

  // Open a perturbation's detail and go to the journey it modifies, without
  // touching the time cursor — unlike selectPerturbation, this is navigation
  // for something already applied, not a fresh application.
  focusPerturbation: (id) => {
    const p = PERTURBATION_BY_ID[id]
    if (!p) return set({ focusId: id })
    set((s) => {
      const journeyId = p.base.includes(s.journeyId) ? s.journeyId : p.base[0]
      return {
        focusId: id,
        journeyId,
        stepIndex: firstStepFor(p, journeyId) ?? 0,
        progress: 0,
        selectedNode: null,
      }
    })
  },

  setFocusMeter: (focusMeter) => set({ focusMeter }),

  // ---- time ---------------------------------------------------------------
  setTimeMode: (timeMode) => set({ timeMode, autoScrub: false }),
  setTrack: (track) => set({ track, autoScrub: false }),
  setTimeMinutes: (timeMinutes) =>
    set({ timeMinutes: Math.max(0, Math.min(SPAN.minutes, timeMinutes)), autoScrub: false }),
  setTimeDays: (timeDays) =>
    set({ timeDays: Math.max(0, Math.min(SPAN.days, timeDays)), autoScrub: false }),

  applyPreset: (preset) =>
    set({
      stack: preset.stack.map((id) => ({ id, on: true })),
      journeyId: preset.journeyId,
      stepIndex: 0,
      progress: 0,
      playing: true,
      entryOpen: false,
      focusId: preset.stack[0],
      timeMode: !!preset.timeMode,
      dockOpen: !!preset.timeMode,
      track: preset.track ?? 'hours',
      timeMinutes: 0,
      timeDays: 0,
      autoScrub: false,
      selectedNode: null,
    }),

  // "Play the crash" and its siblings: scrub the time cursor, not the steps.
  startAutoScrub: () => set((s) => ({
    autoScrub: true,
    timeMinutes: s.track === 'hours' ? 0 : s.timeMinutes,
    timeDays: s.track === 'weeks' ? 0 : s.timeDays,
  })),
  stopAutoScrub: () => set({ autoScrub: false }),

  // ---- entry screen -------------------------------------------------------
  applyEntry: (ids) => {
    if (!ids.length) return set({ entryOpen: false })
    // Open where the picks actually do something, rather than at step 0 of the
    // first pick's journey — which is how choosing "slept badly" and "had a
    // drink" used to hand back an untouched sunlight-to-melatonin chain.
    const { journeyId, stepIndex } = entryPointFor(ids.map((id) => PERTURBATION_BY_ID[id]))
    set({
      stack: ids.map((id) => ({ id, on: true })),
      journeyId,
      stepIndex,
      progress: 0,
      playing: true,
      entryOpen: false,
      focusId: ids[0],
      timeMinutes: 60,
      autoScrub: false,
    })
  },
  skipEntry: () => set({ entryOpen: false }),

  setStep: (i) => set({ stepIndex: i, progress: 0 }),
  togglePlay: () => set((s) => ({ playing: !s.playing })),

  // Scrubbing: t is 0..1 across the whole journey, spanning every step.
  seek: (t) => {
    const journey = get().journey()
    const total = journey.steps.length
    const clamped = Math.max(0, Math.min(1, t))
    const stepIndex = Math.min(total - 1, Math.floor(clamped * total))
    const progress = clamped * total - stepIndex
    set({ stepIndex, progress, playing: false })
  },
  stepBy: (delta) => {
    const journey = get().journey()
    const stepIndex = Math.max(0, Math.min(journey.steps.length - 1, get().stepIndex + delta))
    set({ stepIndex, progress: 0 })
  },
  setSpeed: (speed) => set({ speed }),
  selectNode: (id) => set({ selectedNode: id }),
  hoverNode: (id) => set({ hoveredNode: id }),

  setScale: (scale) => set({ scale }),
  toggleScale: () => set((s) => ({ scale: s.scale === 'brain' ? 'synapse' : 'brain' })),
  toggleFollow: () => set((s) => ({ follow: !s.follow })),
  setNotesOpen: (notesOpen) => set({ notesOpen }),
  recenter: () => set((s) => ({ recenterNonce: s.recenterNonce + 1 })),
  toggleDock: () => set((s) => ({ dockOpen: !s.dockOpen })),

  advance: (dt) => {
    const { playing, progress, stepIndex, speed, autoScrub, track } = get()

    // The time cursor runs on its own clock. Both reveals are tuned to land in
    // under ten seconds so they are screen-recordable in one take.
    if (autoScrub) {
      if (track === 'hours') {
        const next = get().timeMinutes + dt * (SPAN.minutes / 9)
        if (next >= SPAN.minutes) set({ timeMinutes: SPAN.minutes, autoScrub: false })
        else set({ timeMinutes: next })
      } else {
        const next = get().timeDays + dt * (SPAN.days / 9)
        if (next >= SPAN.days) set({ timeDays: SPAN.days, autoScrub: false })
        else set({ timeDays: next })
      }
    }

    if (!playing) return
    const journey = get().journey()
    const next = progress + (dt * speed) / 3.2
    // Any progress short of the destination also clears a stale dwell, which is
    // how every jump, scrub and journey change gets its full pause back.
    if (next < 1) return set({ progress: next, dwell: 0 })
    if (stepIndex >= journey.steps.length - 1) {
      return set({ progress: 1, playing: false, dwell: 0 })
    }
    const dwell = get().dwell + dt * speed
    if (dwell < DWELL) return set({ progress: 1, dwell })
    set({ stepIndex: stepIndex + 1, progress: 0, dwell: 0 })
  },

  restart: () => set({ stepIndex: 0, progress: 0, playing: true }),
}))

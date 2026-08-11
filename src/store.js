import { create } from 'zustand'
import { JOURNEYS } from './data/atlas'
import { PERTURBATION_BY_ID } from './data/perturbations'
import { resolve } from './engine/resolver'

// The two time axes. Ten hours is enough to watch a coffee rise and clear on top
// of a sleep debt that is still growing; eight weeks is enough to watch an SSRI's
// slow track arrive long after its fast one.
export const SPAN = { minutes: 600, days: 56 }

// How long the signal holds at each destination before setting off again.
export const DWELL = 1

// One breakpoint, shared by the CSS and the JS, because the two have to agree:
// below it the side panels stop being columns and become bottom sheets, and the
// code that decides what is open has to know that a sheet covers the brain.
//
// Height is in it as well as width. A phone held sideways is 844 wide and 390
// tall: wide enough to pass a width test, nowhere near tall enough for a layout
// that stacks three columns above a control bar.
export const MOBILE_QUERY = '(max-width: 900px), (max-height: 520px)'
const isNarrow = () =>
  typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
const startedNarrow = isNarrow()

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
  timeMode: false,      // is the time axis in play, or plain step scrubbing
  // On a phone the dock is an overlay on a screen that has no width to spare, so
  // it starts as the slim bar and the reading surfaces open on demand.
  dockOpen: !startedNarrow,
  track: 'hours',       // 'hours' | 'weeks'
  timeMinutes: 0,
  timeDays: 0,
  autoScrub: false,     // the crash reveal, driven from the render loop
  focusMeter: 'alertness',
  // Bumped once each time a journey's animation plays through to its last
  // step, so a toast can announce what the chain actually did. A counter
  // rather than a boolean for the same reason as recenterNonce.
  completedNonce: 0,
  // Bumped to ask the camera rig to drop the user's pan and zoom. A counter
  // rather than a boolean, so repeated presses each register.
  recenterNonce: 0,

  // 'brain' is the whole-organ view; 'synapse' drops to the molecular machinery
  // behind the current step. One continuous world, two scales.
  scale: 'brain',
  follow: true,
  notesOpen: false,

  // ---- chrome: side panels and fullscreen ---------------------------------
  // The panels are overlays on a full-bleed canvas, not layout that squeezes
  // it — so closing one is purely about reclaiming a clear look at the brain,
  // never about the scene needing the room.
  // Narrow screens have room for the brain or a panel, not both — so both start
  // closed there and only one can be up at a time.
  leftOpen: !startedNarrow,
  rightOpen: !startedNarrow,
  fullscreen: false,
  mobile: startedNarrow,
  // Crossing the breakpoint (rotation, a resized window) has to re-decide the
  // chrome: three columns' worth of open panels is two stacked sheets on a phone.
  setMobile: (mobile) =>
    set((s) => {
      if (s.mobile === mobile) return {}
      if (!mobile) return { mobile }
      return { mobile, leftOpen: false, rightOpen: false, dockOpen: false }
    }),
  toggleLeftPanel: () =>
    set((s) => (s.leftOpen
      ? { leftOpen: false }
      : { leftOpen: true, rightOpen: s.mobile ? false : s.rightOpen })),
  toggleRightPanel: () =>
    set((s) => (s.rightOpen
      ? { rightOpen: false }
      : { rightOpen: true, leftOpen: s.mobile ? false : s.leftOpen })),
  closeSheets: () => set((s) => (s.mobile ? { leftOpen: false, rightOpen: false } : {})),
  toggleFullscreen: () => set((s) => ({ fullscreen: !s.fullscreen })),
  setFullscreen: (fullscreen) => set({ fullscreen }),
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
    set((s) => ({
      journeyId: id, stepIndex: 0, progress: 0, playing: true, selectedNode: null, focusId: null,
      // The library is a sheet over the brain on a phone: having picked something,
      // what you want to see is the thing you picked, not the list you picked it from.
      ...(s.mobile ? { leftOpen: false } : null),
    })),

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
      // Always from the top of the chain. Jumping straight to the arrow this
      // thing changes skips the story that leads to it, and for anything whose
      // only arrow is the journey's last one it lands on an animation that is
      // already over. It autoplays, so the changed arrow arrives anyway.
      stepIndex: 0,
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
      ...(s.mobile ? { leftOpen: false } : null),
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
        stepIndex: 0,
        progress: 0,
        selectedNode: null,
        // This is "show me this thing", and on a phone the panel it shows it in
        // is closed — so asking for it has to open it.
        ...(s.mobile ? { rightOpen: true, leftOpen: false } : null),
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
    set((s) => ({
      stack: preset.stack.map((id) => ({ id, on: true })),
      journeyId: preset.journeyId,
      stepIndex: 0,
      progress: 0,
      dwell: 0,
      playing: true,
      focusId: preset.stack[0],
      timeMode: !!preset.timeMode,
      dockOpen: !!preset.timeMode,
      track: preset.track ?? 'hours',
      timeMinutes: 0,
      timeDays: 0,
      autoScrub: false,
      selectedNode: null,
      ...(s.mobile ? { leftOpen: false } : null),
    })),

  // "Play the crash" and its siblings: scrub the time cursor, not the steps.
  startAutoScrub: () => set((s) => ({
    autoScrub: true,
    timeMinutes: s.track === 'hours' ? 0 : s.timeMinutes,
    timeDays: s.track === 'weeks' ? 0 : s.timeDays,
  })),
  stopAutoScrub: () => set({ autoScrub: false }),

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
      // This branch only runs while playing was still true, i.e. exactly on
      // the frame the reveal finishes — not on every frame after, since the
      // `if (!playing) return` above catches those.
      return set((s) => ({ progress: 1, playing: false, dwell: 0, completedNonce: s.completedNonce + 1 }))
    }
    const dwell = get().dwell + dt * speed
    if (dwell < DWELL) return set({ progress: 1, dwell })
    set({ stepIndex: stepIndex + 1, progress: 0, dwell: 0 })
  },

  restart: () => set({ stepIndex: 0, progress: 0, playing: true }),
}))

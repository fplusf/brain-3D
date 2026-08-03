import { create } from 'zustand'
import { JOURNEYS, METERS } from './data/atlas'

const BASELINE = 50

export const useStore = create((set, get) => ({
  journeyId: JOURNEYS[0].id,
  stepIndex: 0,
  progress: 0,
  playing: true,
  speed: 1,
  selectedNode: null,
  hoveredNode: null,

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

  selectJourney: (id) =>
    set({ journeyId: id, stepIndex: 0, progress: 0, playing: true, selectedNode: null }),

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

  advance: (dt) => {
    const { playing, progress, stepIndex, speed } = get()
    if (!playing) return
    const journey = get().journey()
    const next = progress + (dt * speed) / 3.2
    if (next < 1) return set({ progress: next })
    if (stepIndex < journey.steps.length - 1) {
      set({ stepIndex: stepIndex + 1, progress: 0 })
    } else {
      set({ progress: 1, playing: false })
    }
  },

  restart: () => set({ stepIndex: 0, progress: 0, playing: true }),
}))

export function meterValues(journey, stepIndex, progress) {
  const values = Object.fromEntries(METERS.map((m) => [m.id, BASELINE]))
  journey.steps.forEach((step, i) => {
    if (i > stepIndex) return
    const weight = i < stepIndex ? 1 : progress
    for (const [key, delta] of Object.entries(step.effects || {})) {
      if (values[key] === undefined) continue
      values[key] = values[key] + delta * weight
    }
  })
  for (const key of Object.keys(values)) {
    values[key] = Math.max(2, Math.min(100, values[key]))
  }
  return values
}

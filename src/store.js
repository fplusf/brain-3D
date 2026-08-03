import { create } from 'zustand'
import { JOURNEYS, METERS } from './data/atlas'

const BASELINE = 50

export const useStore = create((set, get) => ({
  module: 'learn',
  lessonId: null,
  episodeId: null,
  journeyId: JOURNEYS[0].id,
  stepIndex: 0,
  progress: 0,
  playing: true,
  speed: 1,
  selectedNode: null,
  hoveredNode: null,

  journey: () => JOURNEYS.find((j) => j.id === get().journeyId),

  setModule: (module) => set({ module }),
  openLesson: (lessonId) => set({ module: 'learn', lessonId }),
  closeLesson: () => set({ lessonId: null }),
  openEpisode: (episodeId) => set({ module: 'companion', episodeId }),
  closeEpisode: () => set({ episodeId: null }),

  // Cross-module jumps: land in Explore with the right thing already playing.
  exploreJourney: (id) =>
    set({ module: 'explore', journeyId: id, stepIndex: 0, progress: 0, playing: true, selectedNode: null }),
  exploreStructure: (id) => set({ module: 'explore', selectedNode: id }),

  selectJourney: (id) =>
    set({ journeyId: id, stepIndex: 0, progress: 0, playing: true, selectedNode: null }),

  setStep: (i) => set({ stepIndex: i, progress: 0 }),
  togglePlay: () => set((s) => ({ playing: !s.playing })),
  setSpeed: (speed) => set({ speed }),
  selectNode: (id) => set({ selectedNode: id }),
  hoverNode: (id) => set({ hoveredNode: id }),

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

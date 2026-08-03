import { useMemo } from 'react'
import { useStore } from '../store'
import { resolve } from './resolver'

// React-side access to the resolver.
//
// Deliberately not `useStore((s) => s.resolved())`: that selector would build a
// fresh object on every call, and useSyncExternalStore requires a snapshot that
// is stable between reads. So we select the primitives the resolver depends on
// and memoise the one call. Render-loop code (Synapse, Pathways) reads
// `useStore.getState().resolved()` imperatively instead and never subscribes.
export function useResolved() {
  const journey = useStore((s) => s.journey())
  const stack = useStore((s) => s.stack)
  const stepIndex = useStore((s) => s.stepIndex)
  const progress = useStore((s) => s.progress)
  const minutes = useStore((s) => s.timeMinutes)
  const days = useStore((s) => s.timeDays)

  return useMemo(
    () => resolve(journey, stack, { minutes, days }, stepIndex, progress),
    [journey, stack, minutes, days, stepIndex, progress],
  )
}

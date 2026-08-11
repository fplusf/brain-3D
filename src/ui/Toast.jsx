import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { JOURNEYS } from '../data/atlas'

const VISIBLE_MS = 7000

// Announces what a journey's chain just did, once it has played through to
// its last step. completedNonce only bumps on that transition (see
// store.advance), so this only has to notice the number changing — not
// re-derive "did it just finish" from step/progress itself.
export default function Toast() {
  const completedNonce = useStore((s) => s.completedNonce)
  const journeyId = useStore((s) => s.journeyId)
  const prevNonce = useRef(completedNonce)
  const [journey, setJourney] = useState(null)

  useEffect(() => {
    if (completedNonce !== prevNonce.current) {
      prevNonce.current = completedNonce
      setJourney(JOURNEYS.find((j) => j.id === journeyId) ?? null)
      const timer = setTimeout(() => setJourney(null), VISIBLE_MS)
      return () => clearTimeout(timer)
    }
    prevNonce.current = completedNonce
  }, [completedNonce, journeyId])

  if (!journey) return null

  return (
    <div className="toast" role="status" style={{ '--tint': journey.tint }}>
      <button className="toast__close" onClick={() => setJourney(null)} aria-label="Dismiss">
        ×
      </button>
      <div className="toast__head">{journey.title} complete</div>
      <ul className="toast__lines">
        {journey.summary.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}

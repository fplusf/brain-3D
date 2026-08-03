import { useResolved } from '../engine/useResolved'

// One calm line, never a modal, never repeated per item. It appears whenever
// anything in the stack carries an advisory, and it says the same two things
// every time: this is a mechanism, and it is not about you.
export default function AdvisoryBanner() {
  const resolved = useResolved()
  const advisories = resolved.advisories

  if (!advisories.length) return null
  const multiple = advisories.length > 1
  const names = advisories.map((a) => a.label).join(' + ')

  return (
    <div className="advisory" role="note">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8.2v.1M12 11.4v4.4" />
      </svg>
      <p>
        <strong>{names}</strong> — this shows a mechanism, not a dose, a safety threshold, or medical
        advice. Nothing here assesses you or recommends starting or stopping anything.
        {multiple && ' Combining substances changes the mechanism in ways this model does not attempt to predict.'}
      </p>
    </div>
  )
}

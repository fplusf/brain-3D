import { useState } from 'react'
import { CLAIM_SOURCES, CONFIDENCE_MEANING } from '../data/sources'

// No claim renders without one of these. `contested` in particular is a badge a
// user should be able to see before they read the sentence, because the point of
// the tag is to change how much weight the sentence gets.
const LABEL = {
  established: 'Established',
  hypothesis: 'Hypothesis',
  contested: 'Contested',
}

export function ConfidenceBadge({ level = 'established' }) {
  return (
    <span className={`conf conf--${level}`}>
      <span className="conf__mark" />
      {LABEL[level] ?? level}
    </span>
  )
}

export function Claim({ claim }) {
  const [open, setOpen] = useState(false)
  const source = claim.sourceId ? CLAIM_SOURCES[claim.sourceId] : null
  const uncertain = claim.confidence !== 'established'

  return (
    <li className={`claim claim--${claim.confidence}`}>
      <p className="claim__text">{claim.text}</p>
      <div className="claim__foot">
        <button
          className="claim__badge"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          title="What this tag means"
        >
          <ConfidenceBadge level={claim.confidence} />
        </button>
        {source && (
          <a className="claim__source" href={source.url} target="_blank" rel="noreferrer noopener">
            {source.publisher} ↗
          </a>
        )}
      </div>
      {open && (
        <p className="claim__why">
          {CONFIDENCE_MEANING[claim.confidence]}
          {source && <> Source: {source.title}.</>}
        </p>
      )}
      {uncertain && <span className="claim__edge" aria-hidden="true" />}
    </li>
  )
}

export function ClaimList({ claims }) {
  if (!claims?.length) return null
  return <ul className="claims">{claims.map((c, i) => <Claim key={i} claim={c} />)}</ul>
}

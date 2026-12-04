import type { Strength } from '../lib/validation'

export function StrengthMeter({ strength }: { strength: Strength }) {
  const tone = strength.score <= 1 ? 'weak' : strength.score === 2 ? 'okay' : 'strong'
  return (
    <div className="meter" role="img" aria-label={`Password strength: ${strength.label || 'empty'}`}>
      {[1, 2, 3, 4].map((i) => (
        <span key={i} className={`meter__seg ${i <= strength.score ? `meter__seg--${tone}` : ''}`} />
      ))}
    </div>
  )
}

/** Meter + word ("Weak / Okay / Strong") on one row, for use under a password field. */
export function StrengthRow({ strength }: { strength: Strength }) {
  const tone = strength.score <= 1 ? 'weak' : strength.score === 2 ? 'okay' : 'strong'
  return (
    <div className="meter-row">
      <StrengthMeter strength={strength} />
      {strength.label && <span className={`meter-label meter-label--${tone}`}>{strength.label}</span>}
    </div>
  )
}

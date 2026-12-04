export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

export interface Strength {
  /** 0 = empty, 1 = weak, 2 = long enough but no number, 3 = valid, 4 = strong */
  score: 0 | 1 | 2 | 3 | 4
  label: 'Weak' | 'Okay' | 'Strong' | ''
  valid: boolean
}

/** Valid = at least 8 characters and one number. The score only drives the meter. */
export function passwordStrength(pw: string): Strength {
  if (!pw) return { score: 0, label: '', valid: false }
  let score: Strength['score'] = 1
  if (pw.length >= 8) score = 2
  const valid = pw.length >= 8 && /\d/.test(pw)
  if (valid) score = 3
  if (valid && ((/[a-z]/.test(pw) && /[A-Z]/.test(pw)) || /[^A-Za-z0-9]/.test(pw))) score = 4
  const label = score <= 1 ? 'Weak' : score === 2 ? 'Okay' : 'Strong'
  return { score, label, valid }
}

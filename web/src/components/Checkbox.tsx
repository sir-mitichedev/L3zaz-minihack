import { useId, type ReactNode } from 'react'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
  children: ReactNode
}

export function Checkbox({ checked, onChange, error, children }: Props) {
  const id = useId()
  return (
    <div className="check">
      <label className="check__row" htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-invalid={!!error} />
        <span className={`check__box ${error ? 'check__box--error' : ''}`} aria-hidden="true" />
        <span>{children}</span>
      </label>
      {error && (
        <div className="field__msg">
          <span className="field__error"><span className="dot" aria-hidden="true">!</span>{error}</span>
        </div>
      )}
    </div>
  )
}

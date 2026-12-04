import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  /** small link/text shown on the right of the label (e.g. "Forgot password?") */
  labelAction?: ReactNode
  /** link shown on the right of the error message (e.g. "Sign up") */
  errorAction?: ReactNode
  hint?: string
  /** content between the input and the message, e.g. the strength meter */
  below?: ReactNode
}

export function TextField({ label, value, onChange, error, labelAction, errorAction, hint, below, type = 'text', ...rest }: Props) {
  const id = useId()
  const msgId = `${id}-msg`
  const [shown, setShown] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className="field">
      <div className="field__top">
        <label htmlFor={id}>{label}</label>
        {labelAction}
      </div>
      <div className={`input ${error ? 'input--error' : ''}`}>
        <input
          id={id}
          type={isPassword && shown ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error || hint ? msgId : undefined}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="input__eye"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {shown ? (
                <>
                  <path d="M3 3l18 18" />
                  <path d="M10.6 6.1A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3.2 3.9M6.6 7.6A16 16 0 0 0 2.5 12S6 18 12 18c1.3 0 2.5-.3 3.5-.7" />
                  <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                </>
              ) : (
                <>
                  <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        )}
      </div>
      {below}
      <div className="field__msg" id={msgId}>
        {error ? (
          <>
            <span className="field__error"><span className="dot" aria-hidden="true">!</span>{error}</span>
            {errorAction}
          </>
        ) : (
          hint && <span className="field__hint">{hint}</span>
        )}
      </div>
    </div>
  )
}

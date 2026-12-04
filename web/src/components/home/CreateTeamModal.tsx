import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError } from '../../api/errors'
import type { NewTeam } from '../../types'
import { Button } from '../Button'
import { Icon } from './Icon'

interface Props {
  onClose: () => void
  onCreate: (team: NewTeam) => Promise<void>
}

export function CreateTeamModal({ onClose, onCreate }: Props) {
  const [teamName, setTeamName] = useState('')
  const [description, setDescription] = useState('')
  const [nameError, setNameError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const [loading, setLoading] = useState(false)
  const first = useRef<HTMLInputElement>(null)

  useEffect(() => {
    first.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setFormError(undefined)
    if (!teamName.trim()) {
      setNameError('Enter a team name.')
      return
    }

    setLoading(true)
    try {
      await onCreate({ team_name: teamName.trim(), description: description.trim() })
    } catch (err) {
      const msg = err instanceof ApiError && err.message ? err.message : 'Something went wrong. Try again.'
      setFormError(msg)
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="ct-title">
        <div className="modal__head">
          <h2 id="ct-title">Create a team</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        </div>
        <form onSubmit={submit} noValidate>
          {formError && <div className="form-error" role="alert">{formError}</div>}
          <div className="field">
            <div className="field__top"><label htmlFor="ct-name">Team name</label></div>
            <div className={`input ${nameError ? 'input--error' : ''}`}>
              <input id="ct-name" ref={first} value={teamName} placeholder="Enter team name"
                onChange={(e) => { setTeamName(e.target.value); setNameError(undefined) }} />
            </div>
            {nameError && (
              <div className="field__msg field__msg--tight">
                <span className="field__error"><span className="dot" aria-hidden="true">!</span>{nameError}</span>
              </div>
            )}
          </div>
          <div className="field">
            <div className="field__top"><label htmlFor="ct-desc">Description <span className="optional">(optional)</span></label></div>
            <div className="input input--area">
              <textarea id="ct-desc" rows={3} value={description} placeholder="What are you building and who do you need?"
                onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <div className="modal__actions">
            <button type="button" className="btn btn--outline btn--sm" onClick={onClose}>Cancel</button>
            <Button type="submit" loading={loading} className="btn--sm-fixed btn--create-team">{loading ? 'Creating…' : 'Create team'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

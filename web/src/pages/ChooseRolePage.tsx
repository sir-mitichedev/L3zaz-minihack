import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api/errors'
import { AuthLayout } from '../components/AuthLayout'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types'

export default function ChooseRolePage() {
  const { user, selectRole, logout } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState<Role | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    if (!role) return
    setError(null)
    setLoading(true)
    try {
      await selectRole(role)
      navigate('/home', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError && err.message ? err.message : 'Could not save your role.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout headline={['One last step.', 'Pick your role.']} sub={['Leads create teams and review requests.', 'Members browse teams and ask to join.']}>
      {error && <Banner kind="error" title="Could not continue" detail={error} />}
      <h1>Hi {user?.name?.split(' ')[0] ?? 'there'}, choose your role</h1>
      <p className="lead">How do you want to participate in this hackathon?</p>

      <div className="role-cards" role="radiogroup" aria-label="Choose your role">
        <button type="button" className={`role-card ${role === 'lead' ? 'role-card--on' : ''}`}
          aria-pressed={role === 'lead'} onClick={() => setRole('lead')}>
          <strong>Team Lead</strong>
          <span>Create a team, describe your project, and accept or refuse join requests.</span>
        </button>

        <button type="button" className={`role-card ${role === 'member' ? 'role-card--on' : ''}`}
          aria-pressed={role === 'member'} onClick={() => setRole('member')}>
          <strong>Team Member</strong>
          <span>Browse open teams and send join requests to one or more teams.</span>
        </button>
      </div>

      <Button type="button" disabled={!role} loading={loading} onClick={confirm}>
        {loading ? 'Saving…' : 'Continue'}
      </Button>

      <p className="footer-link">
        Not {user?.discord_username}? <button type="button" className="link-btn" onClick={logout}>Log out</button>
      </p>
    </AuthLayout>
  )
}

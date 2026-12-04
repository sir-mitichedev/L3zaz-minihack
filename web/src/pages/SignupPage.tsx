import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/errors'
import { AuthLayout } from '../components/AuthLayout'
import { AuthTabs } from '../components/AuthTabs'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { Checkbox } from '../components/Checkbox'
import { StrengthRow } from '../components/StrengthMeter'
import { TextField } from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { passwordStrength } from '../lib/validation'

type Errors = { name?: string; discord_username?: string; skills?: string; password?: string; confirm?: string; terms?: string }
type BannerState = { kind: 'error' | 'warn'; title: string; detail: string; retry?: boolean } | null

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [discordUsername, setDiscordUsername] = useState('')
  const [skills, setSkills] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [banner, setBanner] = useState<BannerState>(null)
  const [loading, setLoading] = useState(false)

  const strength = passwordStrength(password)
  const clear = (k: keyof Errors) => setErrors((x) => ({ ...x, [k]: undefined }))

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    setBanner(null)

    const next: Errors = {}
    if (!name.trim()) next.name = 'Enter your full name.'
    if (!discordUsername.trim()) next.discord_username = 'Enter your Discord username.'
    if (!skills.trim()) next.skills = 'Tell teams your skills (e.g. Frontend, Node.js, UI/UX).'
    if (!password) next.password = 'Create a password to continue.'
    else if (!strength.valid) next.password = 'Use 8+ characters with a number.'
    if (!confirm) next.confirm = 'Repeat your password.'
    else if (confirm !== password) next.confirm = 'Passwords don’t match.'
    if (!terms) next.terms = 'Accept the terms to continue.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      await signup({
        name: name.trim(),
        discord_username: discordUsername.trim(),
        skills: skills.trim(),
        password,
      })
      navigate('/choose-role', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.code === 'NETWORK_ERROR') {
        setBanner({ kind: 'warn', title: 'Network error', detail: 'We couldn’t create your account. Try again.', retry: true })
      } else {
        const detail = err instanceof ApiError && err.message ? err.message : 'We couldn’t create your account. Try again.'
        setBanner({ kind: 'error', title: 'Sign up failed', detail })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout headline={['Find your team.', 'Build it together.']} sub={['Post your skills, pick a role and get', 'matched with people who ship.']}>
      {banner && (
        <Banner kind={banner.kind} title={banner.title} detail={banner.detail}
          action={banner.retry ? { label: 'Retry', onClick: () => submit() } : undefined} />
      )}
      <AuthTabs />
      <h1>Create your account</h1>
      <p className="lead">You’ll choose Lead or Member right after this step.</p>

      <form className="auth-form--signup" onSubmit={submit} noValidate>
        <TextField label="Full name" type="text" autoComplete="name" placeholder="Enter your full name"
          value={name} onChange={(v) => { setName(v); clear('name') }} error={errors.name} />
        <TextField label="Discord username" type="text" autoComplete="username" placeholder="Enter your Discord username"
          value={discordUsername} onChange={(v) => { setDiscordUsername(v); clear('discord_username') }} error={errors.discord_username} />
        <TextField label="Skills" type="text" placeholder="Enter your skills"
          value={skills} onChange={(v) => { setSkills(v); clear('skills') }} error={errors.skills} />
        <TextField label="Password" type="password" autoComplete="new-password" placeholder="Create a password"
          value={password} onChange={(v) => { setPassword(v); clear('password') }} error={errors.password}
          hint="Use 8+ characters with a number." below={<StrengthRow strength={strength} />} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat your password"
          value={confirm} onChange={(v) => { setConfirm(v); clear('confirm') }} error={errors.confirm} />
        <Checkbox checked={terms} onChange={(v) => { setTerms(v); clear('terms') }} error={errors.terms}>
          I agree to the HackMate rules & code of conduct.
        </Checkbox>
        <Button type="submit" loading={loading}>{loading ? 'Creating account…' : 'Sign up'}</Button>
      </form>

      <p className="footer-link">Already have an account? <Link className="link" to="/login">Log in</Link></p>
    </AuthLayout>
  )
}

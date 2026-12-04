import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/errors'
import { isBackendOnline } from '../api/http'
import { AuthLayout } from '../components/AuthLayout'
import { AuthTabs } from '../components/AuthTabs'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { TextField } from '../components/TextField'
import { useAuth } from '../context/AuthContext'

type BannerState = { kind: 'error' | 'warn'; title: string; detail: string; retry?: boolean } | null

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [discordUsername, setDiscordUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ discord_username?: string; password?: string }>({})
  const [banner, setBanner] = useState<BannerState>(null)
  const [loading, setLoading] = useState(false)
  const [demoMode, setDemoMode] = useState(false)

  useEffect(() => {
    isBackendOnline().then((online) => setDemoMode(!online))
  }, [])

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    setBanner(null)

    const next: typeof errors = {}
    if (!discordUsername.trim()) next.discord_username = 'Enter your Discord username.'
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    if (next.discord_username || next.password) return

    setLoading(true)
    try {
      const user = await login({ discord_username: discordUsername.trim(), password })
      navigate(user.role ? '/home' : '/choose-role', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.code === 'NETWORK_ERROR') {
        setBanner({ kind: 'warn', title: 'Network error', detail: 'Check your connection and try again.', retry: true })
      } else {
        const detail = err instanceof ApiError && err.message ? err.message : 'Invalid Discord username or password.'
        setBanner({ kind: 'error', title: 'Login failed', detail })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout headline={['Your next team', 'is waiting.']} sub={['Match with builders for hackathons,', 'miniathons and buildathons.']}>
      {banner && (
        <Banner kind={banner.kind} title={banner.title} detail={banner.detail}
          action={banner.retry ? { label: 'Retry', onClick: () => submit() } : undefined} />
      )}
      <AuthTabs />
      <h1>Welcome back</h1>
      <p className="lead">Log in with your Discord username.</p>

      {demoMode && (
        <div className="demo-box demo-box--login">
          <span><strong>Demo mode</strong><br />demo_lead or demo_member · demo1234</span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="link-btn" onClick={() => { setDiscordUsername('demo_lead'); setPassword('demo1234'); setErrors({}); setBanner(null) }}>Lead</button>
            <button type="button" className="link-btn" onClick={() => { setDiscordUsername('demo_member'); setPassword('demo1234'); setErrors({}); setBanner(null) }}>Member</button>
          </div>
        </div>
      )}

      <form onSubmit={submit} noValidate>
        <TextField label="Discord username" type="text" autoComplete="username" placeholder="Enter your Discord username"
          value={discordUsername} onChange={(v) => { setDiscordUsername(v); setErrors((x) => ({ ...x, discord_username: undefined })) }}
          error={errors.discord_username} />
        <TextField label="Password" type="password" autoComplete="current-password" placeholder="Enter your password"
          value={password} onChange={(v) => { setPassword(v); setErrors((x) => ({ ...x, password: undefined })) }}
          error={errors.password} />
        <Button type="submit" loading={loading}>{loading ? 'Signing in…' : 'Log in'}</Button>
      </form>

      <p className="footer-link">New to HackMate? <Link className="link" to="/signup">Create an account</Link></p>
    </AuthLayout>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { hackmateApi } from '../api/hackmate'
import { isBackendOnline } from '../api/http'
import { Banner } from '../components/Banner'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'
import { CreateTeamModal } from '../components/home/CreateTeamModal'
import { Icon } from '../components/home/Icon'
import { TeamCard } from '../components/home/TeamCard'
import { useAuth } from '../context/AuthContext'
import type { NewTeam, Role, Team, TeamUser } from '../types'

type Tab = 'all' | 'mine'

export default function HomePage() {
  const { user, selectRole, logout } = useAuth()
  const [tab, setTab] = useState<Tab>(user?.role === 'lead' ? 'mine' : 'all')
  const [query, setQuery] = useState('')
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [modal, setModal] = useState(false)
  const [switchTarget, setSwitchTarget] = useState<Role | null>(null)
  const [switching, setSwitching] = useState(false)
  const [selectedMember, setSelectedMember] = useState<TeamUser | null>(null)
  const [demoMode, setDemoMode] = useState(false)
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const [online, list] = await Promise.all([isBackendOnline(), hackmateApi.teams()])
      setDemoMode(!online)
      setTeams(list)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(id)
  }, [toast])

  async function handleCreateTeam(n: NewTeam) {
    const team = await hackmateApi.createTeam(n, user!)
    setTeams((x) => [team, ...x])
    setModal(false)
    setTab('mine')
    setToast(`${team.team_name} is live!`)
  }

  async function handleSendRequest(team: Team) {
    setBusy(team._id)
    try {
      await hackmateApi.sendRequest(team._id, user!)
      await load()
      setToast(`Join request sent to ${team.team_name}`)
    } catch {
      setToast('Couldn’t send request. Check your connection.')
    } finally {
      setBusy(null)
    }
  }

  async function handleDecision(teamId: string, userId: string, action: 'accept' | 'refuse') {
    setBusy(teamId)
    try {
      const updated = await hackmateApi.handleRequest(teamId, userId, action)
      setTeams((x) => x.map((t) => (t._id === teamId ? updated : t)))
      setToast(action === 'accept' ? 'Member accepted!' : 'Request refused')
    } catch {
      setToast('Couldn’t update request.')
    } finally {
      setBusy(null)
    }
  }

  if (!user) return null

  const nextRole: Role = user.role === 'lead' ? 'member' : 'lead'

  async function handleSwitchRole() {
    if (!switchTarget) return
    const target = switchTarget
    setSwitching(true)
    try {
      await selectRole(target)
      setSwitchTarget(null)
      await load()
      setTab(target === 'lead' ? 'mine' : 'all')
      setToast(`Switched to ${target}. Previous team data cleared.`)
    } catch {
      setToast('Couldn’t switch role. Check your connection.')
    } finally {
      setSwitching(false)
    }
  }

  const myTeams = teams.filter((t) =>
    user.role === 'lead'
      ? t.lead?._id === user.id
      : t.members.some((m) => m._id === user.id) || t.requests.some((r) => r._id === user.id)
  )
  const baseTeams = tab === 'mine' ? myTeams : teams
  const q = query.trim().toLowerCase()
  const shownTeams = baseTeams.filter((t) =>
    !q || [t.team_name, t.description ?? '', t.lead?.name ?? '', t.lead?.discord_username ?? ''].join(' ').toLowerCase().includes(q)
  )

  const pendingCount = user.role === 'lead'
    ? myTeams.reduce((sum, t) => sum + t.requests.length, 0)
    : myTeams.length

  return (
    <div className="app">
      <header className="app-bar">
        <Logo />
        <div className="app-bar__right">
          <ThemeToggle />
          <span className="app-bar__user">
            {user.name} · <strong>{user.role}</strong>
          </span>
          <Button variant="outline" className="btn--sm-fixed" onClick={() => setSwitchTarget(nextRole)}>
            Switch to {nextRole}
          </Button>
          <Button variant="outline" className="btn--sm-fixed" onClick={logout}>Log out</Button>
        </div>
      </header>

      <main className="app-main">
        <section className="welcome">
          <div>
            <h1>Hi {user.name.split(' ')[0]}, welcome to HackMate.</h1>
            <p>
              {user.role === 'lead'
                ? 'Create your hackathon team and review join requests from builders.'
                : 'Browse teams below and send join requests to teams that fit your skills.'}
            </p>
            <ul className="stats">
              <li><strong>{teams.length}</strong> teams</li>
              <li><strong>@{user.discord_username}</strong></li>
              <li><strong>{user.skills}</strong></li>
            </ul>
          </div>
          {user.role === 'lead' && (
            <button type="button" className="btn btn--amber btn--create-team" onClick={() => setModal(true)}>
              <Icon name="plus" size={18} /> Create a team
            </button>
          )}
          <span className="orb orb--1" aria-hidden="true" /><span className="orb orb--2" aria-hidden="true" />
        </section>

        {demoMode && (
          <Banner kind="warn" title="Demo mode active" detail="Backend server is offline, so sample teams are shown locally. Start the backend to use your real database." />
        )}

        {failed && (
          <Banner kind="warn" title="Couldn’t load teams" detail="Check your backend connection and try again."
            action={{ label: 'Retry', onClick: load }} />
        )}

        <div className="toolbar">
          <div className="nav-tabs" role="tablist" aria-label="Teams">
            <button role="tab" aria-selected={tab === 'all'} className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>
              All Teams <span className="nav-tabs__n">{teams.length}</span>
            </button>
            <button role="tab" aria-selected={tab === 'mine'} className={tab === 'mine' ? 'active' : ''} onClick={() => setTab('mine')}>
              {user.role === 'lead' ? 'My Teams & Requests' : 'My Teams & Pending'} <span className="nav-tabs__n">{pendingCount}</span>
            </button>
          </div>
          <label className="search">
            <Icon name="search" size={18} />
            <input type="search" placeholder="Search teams or leads..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>

        {loading ? (
          <div className="grid" aria-busy="true" aria-label="Loading">
            {[0, 1, 2].map((i) => <div key={i} className="card skeleton" />)}
          </div>
        ) : shownTeams.length ? (
          <div className="grid">
            {shownTeams.map((t) => (
              <TeamCard
                key={t._id}
                team={t}
                currentUser={user}
                busy={busy === t._id}
                onSendRequest={handleSendRequest}
                onHandleRequest={handleDecision}
                onViewProfile={setSelectedMember}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>{tab === 'mine' && user.role === 'lead' ? 'No teams yet' : 'No teams found'}</h3>
            <p>{user.role === 'lead' ? 'Create your first team to start receiving requests.' : 'Try clearing your search or check back soon.'}</p>
            <div className="empty__actions">
              {query && <button type="button" className="btn btn--outline btn--sm" onClick={() => setQuery('')}>Clear search</button>}
              {user.role === 'lead' && <button type="button" className="btn btn--solid btn--sm btn--create-team" onClick={() => setModal(true)}>Create a team</button>}
            </div>
          </div>
        )}
      </main>

      {modal && <CreateTeamModal onClose={() => setModal(false)} onCreate={handleCreateTeam} />}

      {switchTarget && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setSwitchTarget(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="sr-title">
            <div className="modal__head">
              <h2 id="sr-title">Switch to {switchTarget}?</h2>
              <button type="button" className="icon-btn" onClick={() => setSwitchTarget(null)} aria-label="Close">
                <Icon name="close" size={18} />
              </button>
            </div>
            <p className="card__blurb">
              {switchTarget === 'lead'
                ? 'Switching to Team Lead will remove you from all joined teams and cancel all your pending join requests.'
                : 'Switching to Team Member will delete all teams you created and clear their pending requests.'}
            </p>
            <div className="modal__actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setSwitchTarget(null)}>Cancel</button>
              <Button type="button" loading={switching} className="btn--sm-fixed" onClick={handleSwitchRole}>
                {switching ? 'Switching…' : `Yes, switch to ${switchTarget}`}
              </Button>
            </div>
          </div>
        </div>
      )}

      {selectedMember && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setSelectedMember(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mp-title">
            <div className="modal__head">
              <h2 id="mp-title">{selectedMember.name}</h2>
              <button type="button" className="icon-btn" onClick={() => setSelectedMember(null)} aria-label="Close">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="card__section" style={{ marginBottom: 14 }}>
              <span className="label-sm">Discord Username</span>
              <p className="card__blurb">@{selectedMember.discord_username}</p>
            </div>
            <div className="card__section" style={{ marginBottom: 18 }}>
              <span className="label-sm">Skills</span>
              <p className="card__blurb">{selectedMember.skills || 'No skills listed.'}</p>
            </div>
            <div className="modal__actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setSelectedMember(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <div className="toast" role="status" aria-live="polite">{toast}</div>
    </div>
  )
}

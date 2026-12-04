import { ApiError } from './errors'
import type { NewTeam, Team, TeamUser, User } from '../types'

export const TEAMS_KEY = 'hackmate_mock_teams_v2'
const KEY = TEAMS_KEY
const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))
const asTeamUser = (u: User): TeamUser => ({ _id: u.id, name: u.name, discord_username: u.discord_username, skills: u.skills })

const SEED_TEAMS: Team[] = [
  {
    _id: 't1',
    team_name: 'Pixel Pirates',
    description: 'Building a study-buddy matcher for universities.',
    lead: { _id: '1', name: 'Demo Lead', discord_username: 'demo_lead', skills: 'Node.js, Express, MongoDB' },
    members: [
      { _id: 'm1', name: 'Lina Mansour', discord_username: 'lina_ux', skills: 'UI/UX, Figma, Prototyping' },
      { _id: 'm2', name: 'Omar Karim', discord_username: 'omar_k', skills: 'React, TypeScript, CSS' },
    ],
    requests: [
      { _id: 'r1', name: 'Nadia Benali', discord_username: 'nadia_fe', skills: 'React, TypeScript, Tailwind' },
      { _id: 'r2', name: 'Youssef Haddad', discord_username: 'youssef_db', skills: 'Node.js, MongoDB, Docker' },
    ],
  },
  {
    _id: 't2',
    team_name: 'Null Pointers',
    description: 'Campus carpooling app with live maps.',
    lead: { _id: 'l2', name: 'Sara Bouzid', discord_username: 'sara_b', skills: 'Flutter, Firebase' },
    members: [
      { _id: 'm3', name: 'Yanis Tarek', discord_username: 'yanis_t', skills: 'DevOps, Docker, Linux' },
      { _id: 'm4', name: 'Nora Hakim', discord_username: 'nora_h', skills: 'Node.js, PostgreSQL' },
    ],
    requests: [],
  },
  {
    _id: 't3',
    team_name: 'Ship It Sisters',
    description: 'A tiny habit tracker with a social twist.',
    lead: { _id: 'l3', name: 'Amel Dridi', discord_username: 'amel_d', skills: 'Product, UI/UX, React' },
    members: [
      { _id: 'm5', name: 'Rym Saidi', discord_username: 'rym_s', skills: 'Backend, Express, MongoDB' },
    ],
    requests: [],
  },
  {
    _id: 't4',
    team_name: 'Commit Crew',
    description: 'Invoice tool for freelancers, deployed by Sunday.',
    lead: { _id: 'l4', name: 'Karim Larbi', discord_username: 'karim_l', skills: 'Full-stack, Next.js, Stripe' },
    members: [],
    requests: [],
  },
  {
    _id: 't5',
    team_name: 'Green Bytes',
    description: 'Energy usage dashboard powered by a small ML model.',
    lead: { _id: 'l5', name: 'Ines Rahmani', discord_username: 'ines_ml', skills: 'Python, PyTorch, FastAPI' },
    members: [
      { _id: 'm6', name: 'Walid Fares', discord_username: 'walid_f', skills: 'React, Data Visualization' },
    ],
    requests: [],
  },
  {
    _id: 't6',
    team_name: 'Div Soup',
    description: 'Design-system speedrun. We love animations.',
    lead: { _id: 'l6', name: 'Maya Chahid', discord_username: 'maya_c', skills: 'CSS, Motion, Figma' },
    members: [
      { _id: 'm7', name: 'Adam Patel', discord_username: 'adam_p', skills: 'TypeScript, Vite, React' },
    ],
    requests: [],
  },
  {
    _id: 't7',
    team_name: 'Merge Conflicts',
    description: 'Help maintainers triage issues with a bot.',
    lead: { _id: 'l7', name: 'Jules Martin', discord_username: 'jules_v', skills: 'GitHub Actions, Node.js' },
    members: [
      { _id: 'm8', name: 'Samir Ziani', discord_username: 'samir_z', skills: 'Go, Docker, Redis' },
    ],
    requests: [],
  },
  {
    _id: 't8',
    team_name: 'Rubber Ducks',
    description: 'Mental-health check-in app. Privacy first.',
    lead: { _id: 'l8', name: 'Lea Nadir', discord_username: 'lea_n', skills: 'Mobile, Kotlin, Security' },
    members: [],
    requests: [],
  },
]

function load(): Team[] {
  const raw = localStorage.getItem(KEY)
  if (raw) return JSON.parse(raw)
  localStorage.setItem(KEY, JSON.stringify(SEED_TEAMS))
  return SEED_TEAMS
}
const save = (teams: Team[]) => localStorage.setItem(KEY, JSON.stringify(teams))

export const mockData = {
  async teams(): Promise<Team[]> {
    await delay()
    return load()
  },

  async createTeam(n: NewTeam, user: User): Promise<Team> {
    await delay()
    const all = load()
    if (all.some((t) => t.team_name.toLowerCase() === n.team_name.trim().toLowerCase())) {
      throw new ApiError('VALIDATION_ERROR', 'Team name already exists', 400)
    }
    const team: Team = {
      _id: String(Date.now()),
      team_name: n.team_name.trim(),
      description: n.description.trim(),
      lead: asTeamUser(user),
      members: [],
      requests: [],
    }
    save([team, ...all])
    return team
  },

  async sendRequest(teamId: string, user: User): Promise<void> {
    await delay()
    const all = load().map((t) =>
      t._id === teamId && !t.requests.some((r) => r._id === user.id) && !t.members.some((m) => m._id === user.id)
        ? { ...t, requests: [...t.requests, asTeamUser(user)] }
        : t
    )
    save(all)
  },

  async handleRequest(teamId: string, userId: string, action: 'accept' | 'refuse'): Promise<Team> {
    await delay()
    const all = load()
    const idx = all.findIndex((t) => t._id === teamId)
    if (idx === -1) throw new ApiError('ACCOUNT_NOT_FOUND', 'Team not found', 404)
    const team = all[idx]
    const applicant = team.requests.find((r) => r._id === userId)
    const updated: Team = {
      ...team,
      requests: team.requests.filter((r) => r._id !== userId),
      members: action === 'accept' && applicant ? [...team.members, applicant] : team.members,
    }
    all[idx] = updated
    save(all)
    return updated
  },
}

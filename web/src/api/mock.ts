import { ApiError } from './errors'
import { TEAMS_KEY } from './mockData'
import type { AuthResponse, LoginPayload, Role, SignupPayload, User } from '../types'

interface StoredUser extends User { password: string }
const USERS_KEY = 'hackmate_mock_users'
const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))

function users(): StoredUser[] {
  const raw = localStorage.getItem(USERS_KEY)
  if (raw) return JSON.parse(raw)
  const seed: StoredUser[] = [
    { id: '1', name: 'Demo Lead', discord_username: 'demo_lead', skills: 'Node.js, Express, MongoDB', role: 'lead', password: 'demo1234' },
    { id: '2', name: 'Demo Member', discord_username: 'demo_member', skills: 'React, TypeScript, Figma', role: 'member', password: 'demo1234' },
  ]
  localStorage.setItem(USERS_KEY, JSON.stringify(seed))
  return seed
}
const strip = (u: StoredUser): User => ({
  id: u.id,
  name: u.name,
  discord_username: u.discord_username,
  skills: u.skills,
  role: u.role ?? null,
})

export const mockApi = {
  async login({ discord_username, password }: LoginPayload): Promise<AuthResponse> {
    await delay()
    const user = users().find((u) => u.discord_username === discord_username.trim())
    if (!user || user.password !== password) {
      throw new ApiError('INVALID_PASSWORD', 'discord username or password is not valid', 401)
    }
    return { token: `mock-${user.id}`, user: strip(user) }
  },

  async signup({ name, discord_username, skills, password }: SignupPayload): Promise<AuthResponse> {
    await delay()
    const all = users()
    if (all.some((u) => u.discord_username === discord_username.trim())) {
      throw new ApiError('VALIDATION_ERROR', 'user already registered', 400)
    }
    const user: StoredUser = {
      id: String(Date.now()),
      name: name.trim(),
      discord_username: discord_username.trim(),
      skills: skills.trim(),
      role: null,
      password,
    }
    localStorage.setItem(USERS_KEY, JSON.stringify([...all, user]))
    return { token: `mock-${user.id}`, user: strip(user) }
  },

  async selectRole(role: Role, token: string): Promise<AuthResponse> {
    await delay(250)
    const list = users()
    const idx = list.findIndex((u) => `mock-${u.id}` === token)
    if (idx === -1) throw new ApiError('UNAUTHORIZED', 'User not found', 401)
    const prev = list[idx]
    if (prev.role && prev.role !== role) {
      const rawTeams = localStorage.getItem(TEAMS_KEY)
      if (rawTeams) {
        const teams = JSON.parse(rawTeams) as Array<{ lead?: { _id: string }; members: Array<{ _id: string }>; requests: Array<{ _id: string }> }>
        const cleaned = teams
          .filter((t) => t.lead?._id !== prev.id)
          .map((t) => ({
            ...t,
            members: t.members.filter((m) => m._id !== prev.id),
            requests: t.requests.filter((r) => r._id !== prev.id),
          }))
        localStorage.setItem(TEAMS_KEY, JSON.stringify(cleaned))
      }
    }
    list[idx] = { ...prev, role }
    localStorage.setItem(USERS_KEY, JSON.stringify(list))
    return { token, user: strip(list[idx]) }
  },

  async me(token: string): Promise<User> {
    await delay(150)
    const user = users().find((u) => `mock-${u.id}` === token)
    if (!user) throw new ApiError('UNAUTHORIZED', 'Session expired', 401)
    return strip(user)
  },
}

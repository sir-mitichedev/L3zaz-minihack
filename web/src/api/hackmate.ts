import { http, isBackendOnline } from './http'
import { mockData } from './mockData'
import type { NewTeam, Team, User } from '../types'

export const hackmateApi = {
  teams: async (): Promise<Team[]> => {
    if (!(await isBackendOnline())) return mockData.teams()
    const res = await http<{ success: boolean; teams: Team[] }>('/teams')
    return res.teams
  },

  createTeam: async (n: NewTeam, user: User): Promise<Team> => {
    if (!(await isBackendOnline())) return mockData.createTeam(n, user)
    const res = await http<{ success: boolean; team: Team }>('/teams', { method: 'POST', body: n })
    return res.team
  },

  sendRequest: async (teamId: string, user: User): Promise<void> => {
    if (!(await isBackendOnline())) return mockData.sendRequest(teamId, user)
    await http(`/teams/${teamId}/request`, { method: 'POST' })
  },

  handleRequest: async (teamId: string, userId: string, action: 'accept' | 'refuse'): Promise<Team> => {
    if (!(await isBackendOnline())) return mockData.handleRequest(teamId, userId, action)
    const res = await http<{ success: boolean; team: Team }>(`/teams/${teamId}/requests/${userId}`, {
      method: 'PATCH',
      body: { action },
    })
    return res.team
  },
}

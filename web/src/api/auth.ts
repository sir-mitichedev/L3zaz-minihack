import { ApiError } from './errors'
import { http, isBackendOnline } from './http'
import { mockApi } from './mock'
import type { AuthResponse, LoginPayload, Role, SignupPayload, User } from '../types'

export const authApi = {
  login: async (p: LoginPayload): Promise<AuthResponse> =>
    (await isBackendOnline(true))
      ? http<AuthResponse>('/users/login', { method: 'POST', body: p })
      : mockApi.login(p),

  signup: async (p: SignupPayload): Promise<AuthResponse> =>
    (await isBackendOnline(true))
      ? http<AuthResponse>('/users/register', { method: 'POST', body: p })
      : mockApi.signup(p),

  selectRole: async (role: Role, token: string): Promise<AuthResponse> =>
    (await isBackendOnline())
      ? http<AuthResponse>('/users/role', { method: 'PATCH', body: { role } })
      : mockApi.selectRole(role, token),

  me: async (token: string): Promise<User> => {
    const online = await isBackendOnline(true)
    if (!online) return mockApi.me(token)
    if (token.startsWith('mock-')) {
      throw new ApiError('UNAUTHORIZED', 'Session expired', 401)
    }
    const res = await http<{ success: boolean; user: User }>('/users/me')
    return res.user
  },
}

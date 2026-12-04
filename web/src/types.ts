export type Role = 'lead' | 'member'

export interface User {
  id: string
  name: string
  discord_username: string
  skills: string
  role: Role | null
}

export interface AuthResponse {
  success?: boolean
  msg?: string
  token: string
  user: User
}

export interface LoginPayload {
  discord_username: string
  password: string
}

export interface SignupPayload {
  name: string
  discord_username: string
  skills: string
  password: string
}

export interface TeamUser {
  _id: string
  name: string
  discord_username: string
  skills: string
}

export interface Team {
  _id: string
  team_name: string
  description?: string
  lead: TeamUser
  members: TeamUser[]
  requests: TeamUser[]
  createdAt?: string
  updatedAt?: string
}

export interface NewTeam {
  team_name: string
  description: string
}

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'INVALID_PASSWORD'
  | 'ACCOUNT_NOT_FOUND'
  | 'TOO_MANY_ATTEMPTS'
  | 'EMAIL_TAKEN'
  | 'WEAK_PASSWORD'
  | 'VALIDATION_ERROR'
  | 'INVALID_TOKEN'
  | 'UNAUTHORIZED'
  | 'UNKNOWN'

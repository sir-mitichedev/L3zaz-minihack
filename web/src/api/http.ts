import { ApiError, codeFromStatus } from './errors'
import type { ApiErrorCode } from '../types'

export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api'
export const FORCE_MOCK: boolean = import.meta.env.VITE_USE_MOCK === 'true'
const TIMEOUT_MS = 10_000
const HEALTH_CACHE_MS = 5_000

const TOKEN_KEY = 'hackmate_token'
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

let cachedHealth: { ok: boolean; at: number } | null = null

/** True when the real backend is reachable; false when hosted standalone or server is offline. */
export async function isBackendOnline(force = false): Promise<boolean> {
  if (FORCE_MOCK) return false
  if (!force && cachedHealth && Date.now() - cachedHealth.at < HEALTH_CACHE_MS) {
    return cachedHealth.ok
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1500)
  try {
    const res = await fetch(`${API_URL}/health`, { signal: controller.signal })
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null
    const ok = res.ok && data?.ok === true
    cachedHealth = { ok, at: Date.now() }
    return ok
  } catch {
    cachedHealth = { ok: false, at: Date.now() }
    return false
  } finally {
    clearTimeout(timer)
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

/** One place for every HTTP call: adds the token, handles timeouts, turns failures into ApiError. */
export async function http<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const token = tokenStore.get()

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('NETWORK_ERROR', 'Network error')
  } finally {
    clearTimeout(timer)
  }

  let data: { code?: ApiErrorCode; message?: string; msg?: string } & Record<string, unknown> = {}
  try {
    data = await res.json()
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    const msg = data.msg ?? data.message ?? res.statusText
    throw new ApiError(data.code ?? codeFromStatus(res.status), msg, res.status)
  }
  return data as T
}

import type { ApiErrorCode } from '../types'

export class ApiError extends Error {
  code: ApiErrorCode
  status?: number
  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

/** If the backend sends no `code`, guess it from the HTTP status. */
export function codeFromStatus(status: number): ApiErrorCode {
  switch (status) {
    case 401: return 'INVALID_PASSWORD'
    case 404: return 'ACCOUNT_NOT_FOUND'
    case 410: return 'INVALID_TOKEN'
    case 409: return 'EMAIL_TAKEN'
    case 422: return 'VALIDATION_ERROR'
    case 429: return 'TOO_MANY_ATTEMPTS'
    default: return 'UNKNOWN'
  }
}

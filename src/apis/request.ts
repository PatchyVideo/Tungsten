import { getAuthToken } from './authToken'
import { API_ERROR_MAP } from './errorCodes'

interface SuccessResponse<T = unknown> {
  status: 'SUCCEED'
  data: T
  dataerr?: undefined
}

interface FailedResponse {
  status: 'ERROR' | 'FAILED'
  data: string
  dataerr: {
    reason: string
    aux?: unknown | null
  }
}

type ApiResponse<T = unknown> = SuccessResponse<T> | FailedResponse

export interface ApiError { message: string, reason?: string }

export type ApiResult<T> =
  | { ok: true, data: T, headers: Headers }
  | { ok: false, error: ApiError }

/** Resolve a friendly message by reason code; fall back if unknown */
function resolveErrorMessage(reason: string | undefined, fallback: string): string {
  return reason ? API_ERROR_MAP[reason] ?? fallback : fallback
}

/** Unwrap ApiResult; on failure call onError and return null */
export function unwrap<T>(result: ApiResult<T>, onError: (error: ApiError) => void): T | null {
  if (!result.ok) {
    onError(result.error)
    return null
  }
  return result.data
}

// The backend is exposed under /be. In development it is proxied by Vite
// (server.proxy in vite.config.ts); in production it must be reverse-proxied
// by the deployment. Set VITE_API_BASE to use another origin.
export const API_BASE = (import.meta.env.VITE_API_BASE || '/be').replace(/\/+$/, '')
const HEADERS = { 'Content-Type': 'application/json' }

/** Send a POST request and normalize the response into ApiResult */
export async function request<T>(
  endpoint: string,
  payload: any = {},
): Promise<ApiResult<T>> {
  const token = getAuthToken()

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: token ? { ...HEADERS, Authorization: `Bearer ${token}` } : HEADERS,
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  // 401: friendlier message than the generic !res.ok branch below
  if (res.status === 401) {
    return { ok: false, error: { message: API_ERROR_MAP.UNAUTHORISED_OPERATION, reason: 'UNAUTHORISED_OPERATION' } }
  }

  let json: ApiResponse<T> | null = null
  try {
    json = await res.json() as ApiResponse<T>
  }
  catch {
    // Non-JSON response (for example an nginx error page); handled below.
  }

  if (json && res.ok && json.status === 'SUCCEED' && 'data' in json) {
    return { ok: true, data: json.data, headers: res.headers }
  }

  const reason = json && 'dataerr' in json ? json.dataerr?.reason : undefined

  if (json?.status === 'FAILED' && 'dataerr' in json) {
    return { ok: false, error: { message: resolveErrorMessage(reason, `失败：${reason || '未知原因'}`), reason } }
  }

  if (json?.status === 'ERROR') {
    return { ok: false, error: { message: resolveErrorMessage(reason, reason || '未知错误'), reason } }
  }

  if (!res.ok) {
    return { ok: false, error: { message: `网络错误：${res.status}` } }
  }

  return { ok: false, error: { message: json ? `请求错误：${json.status}` : '响应解析失败' } }
}

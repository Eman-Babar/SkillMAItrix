import { ENV } from '../config/env'
import { getStoredTokens, setStoredTokens } from './authStorage'
import { ApiError, mockAuthServer } from './mockAuthServer'

let refreshPromise = null

async function httpRequest(path, { method = 'GET', body, accessToken } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const response = await fetch(`${ENV.API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.code || 'API_ERROR',
      data.detail || data.message || 'Request failed.',
      data,
    )
  }
  return data
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const tokens = getStoredTokens()
    if (!tokens?.refreshToken) {
      throw new ApiError(401, 'NO_REFRESH_TOKEN', 'No refresh token available.')
    }

    const rotated = ENV.USE_MOCK_API
      ? await mockAuthServer.refresh({ refreshToken: tokens.refreshToken })
      : await httpRequest('/auth/refresh', {
          method: 'POST',
          body: { refresh_token: tokens.refreshToken },
        })

    setStoredTokens({
      accessToken: rotated.accessToken,
      refreshToken: rotated.refreshToken,
      sessionId: rotated.sessionId,
    })
    return rotated.accessToken
  })()

  try {
    return await refreshPromise
  } catch (err) {
    setStoredTokens(null)
    throw err
  } finally {
    refreshPromise = null
  }
}

export async function callWithAuth(mockHandler, httpSpec) {
  const tokens = getStoredTokens()
  let accessToken = tokens?.accessToken || null

  const execute = (token) =>
    ENV.USE_MOCK_API
      ? mockHandler(token)
      : httpRequest(httpSpec.path, {
          method: httpSpec.method,
          body: httpSpec.body,
          accessToken: token,
        })

  try {
    return await execute(accessToken)
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && err.code === 'TOKEN_EXPIRED') {
      const nextToken = await refreshAccessToken()
      return execute(nextToken)
    }
    throw err
  }
}

export { httpRequest, ApiError }

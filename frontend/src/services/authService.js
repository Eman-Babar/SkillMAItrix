import { ENV } from '../config/env'
import { callWithAuth, httpRequest } from './apiClient'
import { getStoredTokens, setStoredTokens } from './authStorage'
import { mockAuthServer } from './mockAuthServer'

export const authService = {
  async registerOrganization(payload) {
    const res = ENV.USE_MOCK_API
      ? await mockAuthServer.registerOrganization(payload)
      : await httpRequest('/auth/register-organization', { method: 'POST', body: payload })

    setStoredTokens({
      accessToken: res.accessToken,
      refreshToken: res.refreshToken,
      sessionId: res.sessionId,
    })
    return res
  },

  async login(payload) {
    const res = ENV.USE_MOCK_API
      ? await mockAuthServer.login(payload)
      : await httpRequest('/auth/login', { method: 'POST', body: payload })

    setStoredTokens({
      accessToken: res.accessToken,
      refreshToken: res.refreshToken,
      sessionId: res.sessionId,
    })
    return res
  },

  async logout() {
    const tokens = getStoredTokens()
    try {
      if (ENV.USE_MOCK_API) {
        await mockAuthServer.logout(tokens?.accessToken, tokens?.refreshToken)
      } else {
        await httpRequest('/auth/logout', {
          method: 'POST',
          body: { refresh_token: tokens?.refreshToken },
          accessToken: tokens?.accessToken,
        })
      }
    } finally {
      setStoredTokens(null)
    }
  },

  async verifyEmail(token) {
    return ENV.USE_MOCK_API
      ? mockAuthServer.verifyEmail({ token })
      : httpRequest('/auth/verify-email', { method: 'POST', body: { token } })
  },

  async resendVerification() {
    return callWithAuth(
      (token) => mockAuthServer.resendVerification(token),
      { path: '/auth/resend-verification', method: 'POST' },
    )
  },

  async requestPasswordReset(email) {
    return ENV.USE_MOCK_API
      ? mockAuthServer.requestPasswordReset({ email })
      : httpRequest('/auth/forgot-password', { method: 'POST', body: { email } })
  },

  async resetPassword(payload) {
    return ENV.USE_MOCK_API
      ? mockAuthServer.resetPassword(payload)
      : httpRequest('/auth/reset-password', { method: 'POST', body: payload })
  },

  async getMe() {
    return callWithAuth(
      (token) => mockAuthServer.getMe(token),
      { path: '/auth/me', method: 'GET' },
    )
  },

  async updateProfile(payload) {
    return callWithAuth(
      (token) => mockAuthServer.updateProfile(token, payload),
      { path: '/users/me', method: 'PATCH', body: payload },
    )
  },

  async changePassword(payload) {
    return callWithAuth(
      (token) => mockAuthServer.changePassword(token, payload),
      { path: '/auth/change-password', method: 'POST', body: payload },
    )
  },

  async listSessions() {
    return callWithAuth(
      (token) => mockAuthServer.listSessions(token),
      { path: '/auth/sessions', method: 'GET' },
    )
  },

  async revokeSession(sessionId) {
    return callWithAuth(
      (token) => mockAuthServer.revokeSession(token, sessionId),
      { path: `/auth/sessions/${sessionId}`, method: 'DELETE' },
    )
  },

  async revokeOtherSessions() {
    return callWithAuth(
      (token) => mockAuthServer.revokeOtherSessions(token),
      { path: '/auth/sessions/revoke-others', method: 'POST' },
    )
  },

  async listOrgUsers(requestedOrgId = null) {
    return callWithAuth(
      (token) => mockAuthServer.listOrgUsers(token, requestedOrgId),
      { path: '/users', method: 'GET' },
    )
  },

  async createOrgUser(payload) {
    return callWithAuth(
      (token) => mockAuthServer.createOrgUser(token, payload),
      { path: '/users', method: 'POST', body: payload },
    )
  },

  async updateOrgUserRole(userId, role) {
    return callWithAuth(
      (token) => mockAuthServer.updateOrgUserRole(token, userId, role),
      { path: `/users/${userId}/role`, method: 'PATCH', body: { role } },
    )
  },

  async setOrgUserStatus(userId, status) {
    return callWithAuth(
      (token) => mockAuthServer.setOrgUserStatus(token, userId, status),
      { path: `/users/${userId}/status`, method: 'PATCH', body: { status } },
    )
  },

  async updateOrganization(payload) {
    return callWithAuth(
      (token) => mockAuthServer.updateOrganization(token, payload),
      { path: '/organizations/current', method: 'PATCH', body: payload },
    )
  },

  async listAuditLogs() {
    return callWithAuth(
      (token) => mockAuthServer.listAuditLogs(token),
      { path: '/audit-logs', method: 'GET' },
    )
  },

  async probeCrossTenantUser(foreignUserId) {
    return callWithAuth(
      (token) => mockAuthServer.probeCrossTenantUser(token, foreignUserId),
      { path: `/users/${foreignUserId}`, method: 'GET' },
    )
  },
}

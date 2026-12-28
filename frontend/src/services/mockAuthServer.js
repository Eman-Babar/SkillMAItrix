import { ROLES } from '../constants/roles'
import {
  getMockDb,
  getStoredMailbox,
  saveMockDb,
  saveStoredMailbox,
} from './authStorage'

export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

const ACCESS_TTL_MS = 15 * 60 * 1000
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000
const VERIFY_TTL_MS = 24 * 60 * 60 * 1000
const RESET_TTL_MS = 60 * 60 * 1000

function randomId(prefix) {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14)
  return `${prefix}_${rand}`
}

function encodeBase64Url(obj) {
  const json = JSON.stringify(obj)
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

function decodeBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const json = decodeURIComponent(escape(atob(padded)))
  return JSON.parse(json)
}

async function hashPassword(password, salt = 'smx_salt_v1') {
  const input = `${salt}:${password}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', data)
    const bytes = Array.from(new Uint8Array(digest))
    return `sha256$${salt}$${bytes.map((b) => b.toString(16).padStart(2, '0')).join('')}`
  }
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `fnv1a$${salt}$${(hash >>> 0).toString(16).padStart(8, '0')}`
}

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function detectDeviceLabel() {
  if (typeof navigator === 'undefined') return 'Vitest Test Client'
  const ua = navigator.userAgent || ''
  if (ua.includes('Edg')) return 'Microsoft Edge on Windows'
  if (ua.includes('Chrome')) return 'Chrome Desktop Browser'
  if (ua.includes('Firefox')) return 'Firefox Desktop Browser'
  if (ua.includes('Safari')) return 'Safari Browser'
  return 'Web Browser Session'
}

function sanitizeUser(user) {
  return {
    id: user.id,
    organizationId: user.organizationId,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    jobTitle: user.jobTitle,
    department: user.department,
    status: user.status,
    emailVerified: user.emailVerified,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  }
}

async function createInitialSeedDb() {
  const now = new Date().toISOString()
  const demoHash = await hashPassword('SkillPass!2026')

  const db = {
    organizations: [
      {
        id: 'org_apex',
        name: 'Apex Systems',
        slug: 'apex-systems',
        industry: 'Cloud & Platform Engineering',
        sizeBand: '50-200',
        createdAt: now,
      },
      {
        id: 'org_novacloud',
        name: 'NovaCloud Labs',
        slug: 'novacloud-labs',
        industry: 'FinTech Infrastructure',
        sizeBand: '20-50',
        createdAt: now,
      },
    ],
    users: [
      {
        id: 'usr_apex_admin',
        organizationId: 'org_apex',
        fullName: 'Amina Tariq',
        email: 'admin@apexsystems.dev',
        passwordHash: demoHash,
        role: ROLES.ORG_ADMIN,
        jobTitle: 'VP of Engineering Operations',
        department: 'Engineering Governance',
        status: 'active',
        emailVerified: true,
        lastLoginAt: now,
        createdAt: now,
      },
      {
        id: 'usr_apex_manager',
        organizationId: 'org_apex',
        fullName: 'Bilal Mahmood',
        email: 'manager@apexsystems.dev',
        passwordHash: demoHash,
        role: ROLES.TEAM_MANAGER,
        jobTitle: 'Platform Engineering Manager',
        department: 'Core Platform',
        status: 'active',
        emailVerified: true,
        lastLoginAt: now,
        createdAt: now,
      },
      {
        id: 'usr_apex_employee',
        organizationId: 'org_apex',
        fullName: 'Sara Malik',
        email: 'employee@apexsystems.dev',
        passwordHash: demoHash,
        role: ROLES.EMPLOYEE,
        jobTitle: 'Senior Full-Stack Engineer',
        department: 'Core Platform',
        status: 'active',
        emailVerified: true,
        lastLoginAt: now,
        createdAt: now,
      },
      {
        id: 'usr_apex_inactive',
        organizationId: 'org_apex',
        fullName: 'Usman Raza',
        email: 'inactive@apexsystems.dev',
        passwordHash: demoHash,
        role: ROLES.EMPLOYEE,
        jobTitle: 'QA Automation Engineer',
        department: 'Quality Engineering',
        status: 'deactivated',
        emailVerified: true,
        lastLoginAt: null,
        createdAt: now,
      },
      {
        id: 'usr_nova_admin',
        organizationId: 'org_novacloud',
        fullName: 'Elena Vance',
        email: 'admin@novacloud.io',
        passwordHash: demoHash,
        role: ROLES.ORG_ADMIN,
        jobTitle: 'Head of Technology',
        department: 'Executive',
        status: 'active',
        emailVerified: true,
        lastLoginAt: now,
        createdAt: now,
      },
    ],
    sessions: [],
    verificationTokens: [],
    resetTokens: [],
    auditLogs: [
      {
        id: 'aud_seed_1',
        organizationId: 'org_apex',
        actorUserId: 'usr_apex_admin',
        actorEmail: 'admin@apexsystems.dev',
        action: 'ORG_CREATED',
        target: 'Apex Systems',
        metadata: { slug: 'apex-systems' },
        createdAt: now,
      },
      {
        id: 'aud_seed_2',
        organizationId: 'org_novacloud',
        actorUserId: 'usr_nova_admin',
        actorEmail: 'admin@novacloud.io',
        action: 'ORG_CREATED',
        target: 'NovaCloud Labs',
        metadata: { slug: 'novacloud-labs' },
        createdAt: now,
      },
    ],
  }

  saveMockDb(db)
  return db
}

async function ensureDb() {
  const existing = getMockDb()
  if (existing) return existing
  return createInitialSeedDb()
}

function appendAudit(db, { organizationId, actorUserId, actorEmail, action, target, metadata = {} }) {
  db.auditLogs.unshift({
    id: randomId('aud'),
    organizationId,
    actorUserId,
    actorEmail,
    action,
    target,
    metadata,
    createdAt: new Date().toISOString(),
  })
}

function deliverDevMail({ to, subject, type, token, linkPath, organizationName }) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'
  const fullUrl = `${origin}${linkPath}?token=${encodeURIComponent(token)}`
  console.info(`[SkillMAItrix Dev Mailer] (${type}) To: ${to} | Subject: ${subject} | Link: ${fullUrl}`)

  const mailbox = getStoredMailbox()
  const entry = {
    id: randomId('mail'),
    to,
    subject,
    type,
    token,
    linkPath: `${linkPath}?token=${encodeURIComponent(token)}`,
    organizationName,
    sentAt: new Date().toISOString(),
  }
  saveStoredMailbox([entry, ...mailbox])
  return entry
}

function issueTokenPair(db, user) {
  const nowMs = Date.now()
  const sessionId = randomId('ses')
  const refreshToken = `smx.rt.${randomId('tok')}${randomId('sec')}`

  const session = {
    id: sessionId,
    userId: user.id,
    organizationId: user.organizationId,
    refreshToken,
    deviceLabel: detectDeviceLabel(),
    ipAddress: '127.0.0.1 (Local)',
    createdAt: new Date(nowMs).toISOString(),
    lastActiveAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(nowMs + REFRESH_TTL_MS).toISOString(),
    revokedAt: null,
  }
  db.sessions.unshift(session)

  const accessPayload = {
    sub: user.id,
    orgId: user.organizationId,
    role: user.role,
    sid: sessionId,
    iat: Math.floor(nowMs / 1000),
    exp: Math.floor((nowMs + ACCESS_TTL_MS) / 1000),
  }
  const accessToken = `smx.at.${encodeBase64Url(accessPayload)}`

  return { accessToken, refreshToken, sessionId }
}

async function authenticateRequest(db, accessToken) {
  if (!accessToken || !accessToken.startsWith('smx.at.')) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Authentication required.')
  }

  let payload
  try {
    payload = decodeBase64Url(accessToken.slice('smx.at.'.length))
  } catch {
    throw new ApiError(401, 'INVALID_TOKEN', 'Invalid access token.')
  }

  if (!payload?.exp || payload.exp * 1000 <= Date.now()) {
    throw new ApiError(401, 'TOKEN_EXPIRED', 'Access token has expired.')
  }

  const session = db.sessions.find((s) => s.id === payload.sid)
  if (!session || session.revokedAt || new Date(session.expiresAt).getTime() <= Date.now()) {
    throw new ApiError(401, 'SESSION_REVOKED', 'Your session has been revoked or expired.')
  }

  const user = db.users.find((u) => u.id === payload.sub)
  if (!user) {
    throw new ApiError(401, 'USER_NOT_FOUND', 'User account no longer exists.')
  }

  if (user.status !== 'active') {
    throw new ApiError(403, 'ACCOUNT_DEACTIVATED', 'This account has been deactivated by an administrator.')
  }

  const organization = db.organizations.find((o) => o.id === user.organizationId)
  if (!organization) {
    throw new ApiError(403, 'ORG_NOT_FOUND', 'Organization context could not be verified.')
  }

  session.lastActiveAt = new Date().toISOString()
  return { user, organization, session, payload }
}

function requireRole(user, allowedRoles) {
  if (!allowedRoles.includes(user.role)) {
    throw new ApiError(
      403,
      'INSUFFICIENT_ROLE',
      'You do not have permission to perform this action.',
    )
  }
}

function assertSameOrganization(callerOrgId, targetOrgId, resourceLabel = 'resource') {
  if (callerOrgId !== targetOrgId) {
    throw new ApiError(
      403,
      'CROSS_TENANT_FORBIDDEN',
      `Tenant isolation enforced: cross-organization access to ${resourceLabel} is denied.`,
    )
  }
}

export const mockAuthServer = {
  async registerOrganization({ organizationName, industry, sizeBand, fullName, email, password }) {
    const db = await ensureDb()
    const normalizedEmail = email.trim().toLowerCase()
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new ApiError(409, 'EMAIL_EXISTS', 'An account with this email already exists.')
    }
    if (!organizationName?.trim() || !fullName?.trim()) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Organization name and full name are required.')
    }
    if (!password || password.length < 8) {
      throw new ApiError(422, 'WEAK_PASSWORD', 'Password must be at least 8 characters long.')
    }

    const now = new Date().toISOString()
    const orgId = randomId('org')
    const baseSlug = slugify(organizationName) || 'organization'
    const slug = db.organizations.some((o) => o.slug === baseSlug)
      ? `${baseSlug}-${orgId.slice(-4)}`
      : baseSlug

    const organization = {
      id: orgId,
      name: organizationName.trim(),
      slug,
      industry: industry?.trim() || 'Technology & Engineering',
      sizeBand: sizeBand || '10-50',
      createdAt: now,
    }

    const user = {
      id: randomId('usr'),
      organizationId: orgId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      role: ROLES.ORG_ADMIN,
      jobTitle: 'Organization Administrator',
      department: 'Administration',
      status: 'active',
      emailVerified: false,
      lastLoginAt: now,
      createdAt: now,
    }

    const verifyToken = randomId('vrf')
    db.organizations.push(organization)
    db.users.push(user)
    db.verificationTokens.push({
      token: verifyToken,
      userId: user.id,
      organizationId: orgId,
      expiresAt: new Date(Date.now() + VERIFY_TTL_MS).toISOString(),
      usedAt: null,
    })

    const tokens = issueTokenPair(db, user)
    appendAudit(db, {
      organizationId: orgId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'ORG_REGISTERED',
      target: organization.name,
      metadata: { role: user.role },
    })
    saveMockDb(db)

    deliverDevMail({
      to: user.email,
      subject: `Verify your SkillMAItrix account for ${organization.name}`,
      type: 'EMAIL_VERIFICATION',
      token: verifyToken,
      linkPath: '/verify-email',
      organizationName: organization.name,
    })

    return {
      user: sanitizeUser(user),
      organization,
      ...tokens,
    }
  },

  async login({ email, password }) {
    const db = await ensureDb()
    const normalizedEmail = (email || '').trim().toLowerCase()
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail)
    const candidateHash = await hashPassword(password || '')

    if (!user || user.passwordHash !== candidateHash) {
      if (user) {
        appendAudit(db, {
          organizationId: user.organizationId,
          actorUserId: user.id,
          actorEmail: user.email,
          action: 'LOGIN_FAILED',
          target: user.email,
          metadata: { reason: 'Invalid credentials' },
        })
        saveMockDb(db)
      }
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.')
    }

    if (user.status !== 'active') {
      appendAudit(db, {
        organizationId: user.organizationId,
        actorUserId: user.id,
        actorEmail: user.email,
        action: 'LOGIN_BLOCKED_DEACTIVATED',
        target: user.email,
      })
      saveMockDb(db)
      throw new ApiError(
        403,
        'ACCOUNT_DEACTIVATED',
        'Your account is deactivated. Contact your Organization Admin.',
      )
    }

    const organization = db.organizations.find((o) => o.id === user.organizationId)
    user.lastLoginAt = new Date().toISOString()
    const tokens = issueTokenPair(db, user)

    appendAudit(db, {
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'LOGIN_SUCCESS',
      target: user.email,
      metadata: { sessionId: tokens.sessionId },
    })
    saveMockDb(db)

    return {
      user: sanitizeUser(user),
      organization,
      ...tokens,
    }
  },

  async refresh({ refreshToken }) {
    const db = await ensureDb()
    const session = db.sessions.find((s) => s.refreshToken === refreshToken)
    if (!session || session.revokedAt || new Date(session.expiresAt).getTime() <= Date.now()) {
      throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh session is invalid or expired.')
    }

    const user = db.users.find((u) => u.id === session.userId)
    if (!user || user.status !== 'active') {
      session.revokedAt = new Date().toISOString()
      saveMockDb(db)
      throw new ApiError(403, 'ACCOUNT_DEACTIVATED', 'Account is deactivated.')
    }

    const newRefreshToken = `smx.rt.${randomId('tok')}${randomId('sec')}`
    const nowMs = Date.now()
    session.refreshToken = newRefreshToken
    session.lastActiveAt = new Date(nowMs).toISOString()

    const accessPayload = {
      sub: user.id,
      orgId: user.organizationId,
      role: user.role,
      sid: session.id,
      iat: Math.floor(nowMs / 1000),
      exp: Math.floor((nowMs + ACCESS_TTL_MS) / 1000),
    }
    saveMockDb(db)

    return {
      accessToken: `smx.at.${encodeBase64Url(accessPayload)}`,
      refreshToken: newRefreshToken,
      sessionId: session.id,
    }
  },

  async logout(accessToken, refreshToken) {
    const db = await ensureDb()
    let session = null
    if (refreshToken) {
      session = db.sessions.find((s) => s.refreshToken === refreshToken && !s.revokedAt)
    }
    if (!session && accessToken) {
      try {
        const payload = decodeBase64Url(accessToken.slice('smx.at.'.length))
        session = db.sessions.find((s) => s.id === payload.sid && !s.revokedAt)
      } catch {
        // Ignore malformed token on logout
      }
    }
    if (session) {
      session.revokedAt = new Date().toISOString()
      const user = db.users.find((u) => u.id === session.userId)
      if (user) {
        appendAudit(db, {
          organizationId: user.organizationId,
          actorUserId: user.id,
          actorEmail: user.email,
          action: 'LOGOUT',
          target: session.id,
        })
      }
      saveMockDb(db)
    }
    return { ok: true }
  },

  async verifyEmail({ token }) {
    const db = await ensureDb()
    const record = db.verificationTokens.find((t) => t.token === token)
    if (!record || record.usedAt || new Date(record.expiresAt).getTime() <= Date.now()) {
      throw new ApiError(400, 'INVALID_VERIFICATION_TOKEN', 'Verification link is invalid or expired.')
    }
    const user = db.users.find((u) => u.id === record.userId)
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.')
    }
    record.usedAt = new Date().toISOString()
    user.emailVerified = true
    appendAudit(db, {
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'EMAIL_VERIFIED',
      target: user.email,
    })
    saveMockDb(db)
    return { user: sanitizeUser(user), message: 'Email address verified successfully.' }
  },

  async resendVerification(accessToken) {
    const db = await ensureDb()
    const { user, organization } = await authenticateRequest(db, accessToken)
    if (user.emailVerified) {
      return { message: 'Email is already verified.' }
    }
    const verifyToken = randomId('vrf')
    db.verificationTokens.push({
      token: verifyToken,
      userId: user.id,
      organizationId: user.organizationId,
      expiresAt: new Date(Date.now() + VERIFY_TTL_MS).toISOString(),
      usedAt: null,
    })
    saveMockDb(db)

    deliverDevMail({
      to: user.email,
      subject: `Verify your SkillMAItrix email (${organization.name})`,
      type: 'EMAIL_VERIFICATION',
      token: verifyToken,
      linkPath: '/verify-email',
      organizationName: organization.name,
    })

    return { message: 'Verification link dispatched (check Dev Mail Preview).' }
  },

  async requestPasswordReset({ email }) {
    const db = await ensureDb()
    const normalizedEmail = (email || '').trim().toLowerCase()
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail)
    if (user) {
      const organization = db.organizations.find((o) => o.id === user.organizationId)
      const resetToken = randomId('rst')
      db.resetTokens.push({
        token: resetToken,
        userId: user.id,
        organizationId: user.organizationId,
        expiresAt: new Date(Date.now() + RESET_TTL_MS).toISOString(),
        usedAt: null,
      })
      appendAudit(db, {
        organizationId: user.organizationId,
        actorUserId: user.id,
        actorEmail: user.email,
        action: 'PASSWORD_RESET_REQUESTED',
        target: user.email,
      })
      saveMockDb(db)

      deliverDevMail({
        to: user.email,
        subject: 'Reset your SkillMAItrix password',
        type: 'PASSWORD_RESET',
        token: resetToken,
        linkPath: '/reset-password',
        organizationName: organization?.name || 'SkillMAItrix',
      })
    }
    // Always return generic confirmation to prevent account enumeration
    return {
      message: 'If an account matches that email, a password reset link has been sent.',
    }
  },

  async resetPassword({ token, newPassword }) {
    const db = await ensureDb()
    if (!newPassword || newPassword.length < 8) {
      throw new ApiError(422, 'WEAK_PASSWORD', 'New password must be at least 8 characters long.')
    }
    const record = db.resetTokens.find((t) => t.token === token)
    if (!record || record.usedAt || new Date(record.expiresAt).getTime() <= Date.now()) {
      throw new ApiError(400, 'INVALID_RESET_TOKEN', 'Password reset token is invalid or expired.')
    }
    const user = db.users.find((u) => u.id === record.userId)
    if (!user) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.')
    }

    record.usedAt = new Date().toISOString()
    user.passwordHash = await hashPassword(newPassword)

    const now = new Date().toISOString()
    db.sessions.forEach((s) => {
      if (s.userId === user.id && !s.revokedAt) {
        s.revokedAt = now
      }
    })

    appendAudit(db, {
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'PASSWORD_RESET_COMPLETED',
      target: user.email,
    })
    saveMockDb(db)
    return { message: 'Password updated and all prior sessions revoked.' }
  },

  async getMe(accessToken) {
    const db = await ensureDb()
    const { user, organization, session } = await authenticateRequest(db, accessToken)
    saveMockDb(db)
    return {
      user: sanitizeUser(user),
      organization,
      currentSessionId: session.id,
    }
  },

  async updateProfile(accessToken, { fullName, jobTitle, department }) {
    const db = await ensureDb()
    const { user, organization } = await authenticateRequest(db, accessToken)
    if (!fullName?.trim()) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Full name cannot be empty.')
    }
    user.fullName = fullName.trim()
    user.jobTitle = jobTitle?.trim() || ''
    user.department = department?.trim() || ''

    appendAudit(db, {
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'PROFILE_UPDATED',
      target: user.email,
    })
    saveMockDb(db)
    return { user: sanitizeUser(user), organization }
  },

  async changePassword(accessToken, { currentPassword, newPassword }) {
    const db = await ensureDb()
    const { user, session } = await authenticateRequest(db, accessToken)
    const currentHash = await hashPassword(currentPassword || '')
    if (user.passwordHash !== currentHash) {
      throw new ApiError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect.')
    }
    if (!newPassword || newPassword.length < 8) {
      throw new ApiError(422, 'WEAK_PASSWORD', 'New password must be at least 8 characters long.')
    }

    user.passwordHash = await hashPassword(newPassword)
    const now = new Date().toISOString()
    db.sessions.forEach((s) => {
      if (s.userId === user.id && s.id !== session.id && !s.revokedAt) {
        s.revokedAt = now
      }
    })

    appendAudit(db, {
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'PASSWORD_CHANGED',
      target: user.email,
    })
    saveMockDb(db)
    return { message: 'Password updated. Other active sessions have been signed out.' }
  },

  async listSessions(accessToken) {
    const db = await ensureDb()
    const { user, session } = await authenticateRequest(db, accessToken)
    const sessions = db.sessions
      .filter((s) => s.userId === user.id && !s.revokedAt)
      .map((s) => ({
        id: s.id,
        deviceLabel: s.deviceLabel,
        ipAddress: s.ipAddress,
        createdAt: s.createdAt,
        lastActiveAt: s.lastActiveAt,
        expiresAt: s.expiresAt,
        isCurrent: s.id === session.id,
      }))
    saveMockDb(db)
    return { sessions }
  },

  async revokeSession(accessToken, targetSessionId) {
    const db = await ensureDb()
    const { user } = await authenticateRequest(db, accessToken)
    const target = db.sessions.find((s) => s.id === targetSessionId)
    if (!target) {
      throw new ApiError(404, 'SESSION_NOT_FOUND', 'Session not found.')
    }
    assertSameOrganization(user.organizationId, target.organizationId, 'session')
    if (target.userId !== user.id) {
      requireRole(user, [ROLES.ORG_ADMIN])
    }
    target.revokedAt = new Date().toISOString()
    appendAudit(db, {
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'SESSION_REVOKED',
      target: targetSessionId,
    })
    saveMockDb(db)
    return { revokedSessionId: targetSessionId }
  },

  async revokeOtherSessions(accessToken) {
    const db = await ensureDb()
    const { user, session } = await authenticateRequest(db, accessToken)
    const now = new Date().toISOString()
    let count = 0
    db.sessions.forEach((s) => {
      if (s.userId === user.id && s.id !== session.id && !s.revokedAt) {
        s.revokedAt = now
        count += 1
      }
    })
    appendAudit(db, {
      organizationId: user.organizationId,
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'OTHER_SESSIONS_REVOKED',
      target: `${count} session(s)`,
    })
    saveMockDb(db)
    return { revokedCount: count }
  },

  async listOrgUsers(accessToken, requestedOrgId = null) {
    const db = await ensureDb()
    const { user } = await authenticateRequest(db, accessToken)
    requireRole(user, [ROLES.ORG_ADMIN, ROLES.TEAM_MANAGER])
    if (requestedOrgId) {
      assertSameOrganization(user.organizationId, requestedOrgId, 'organization users')
    }
    const users = db.users
      .filter((u) => u.organizationId === user.organizationId)
      .map(sanitizeUser)
    return { users }
  },

  async createOrgUser(accessToken, { fullName, email, role, jobTitle, department, password }) {
    const db = await ensureDb()
    const { user: actor, organization } = await authenticateRequest(db, accessToken)
    requireRole(actor, [ROLES.ORG_ADMIN])

    const normalizedEmail = (email || '').trim().toLowerCase()
    if (!fullName?.trim() || !normalizedEmail) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Full name and email are required.')
    }
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new ApiError(409, 'EMAIL_EXISTS', 'A user with this email already exists.')
    }
    if (!Object.values(ROLES).includes(role)) {
      throw new ApiError(422, 'INVALID_ROLE', 'Selected role is invalid.')
    }

    const newUser = {
      id: randomId('usr'),
      organizationId: actor.organizationId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password || 'SkillPass!2026'),
      role,
      jobTitle: jobTitle?.trim() || 'Team Member',
      department: department?.trim() || 'Engineering',
      status: 'active',
      emailVerified: false,
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    }

    const verifyToken = randomId('vrf')
    db.users.push(newUser)
    db.verificationTokens.push({
      token: verifyToken,
      userId: newUser.id,
      organizationId: actor.organizationId,
      expiresAt: new Date(Date.now() + VERIFY_TTL_MS).toISOString(),
      usedAt: null,
    })

    appendAudit(db, {
      organizationId: actor.organizationId,
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: 'USER_PROVISIONED',
      target: newUser.email,
      metadata: { role: newUser.role },
    })
    saveMockDb(db)

    deliverDevMail({
      to: newUser.email,
      subject: `You've been added to ${organization.name} on SkillMAItrix`,
      type: 'INVITE_VERIFICATION',
      token: verifyToken,
      linkPath: '/verify-email',
      organizationName: organization.name,
    })

    return { user: sanitizeUser(newUser) }
  },

  async updateOrgUserRole(accessToken, targetUserId, nextRole) {
    const db = await ensureDb()
    const { user: actor } = await authenticateRequest(db, accessToken)
    requireRole(actor, [ROLES.ORG_ADMIN])

    const target = db.users.find((u) => u.id === targetUserId)
    if (!target) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'Target user not found.')
    }
    assertSameOrganization(actor.organizationId, target.organizationId, 'user record')
    if (!Object.values(ROLES).includes(nextRole)) {
      throw new ApiError(422, 'INVALID_ROLE', 'Invalid role.')
    }
    if (target.id === actor.id && nextRole !== ROLES.ORG_ADMIN) {
      throw new ApiError(400, 'SELF_DEMOTION_BLOCKED', 'You cannot remove your own Organization Admin role.')
    }

    const prevRole = target.role
    target.role = nextRole
    appendAudit(db, {
      organizationId: actor.organizationId,
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: 'USER_ROLE_UPDATED',
      target: target.email,
      metadata: { from: prevRole, to: nextRole },
    })
    saveMockDb(db)
    return { user: sanitizeUser(target) }
  },

  async setOrgUserStatus(accessToken, targetUserId, status) {
    const db = await ensureDb()
    const { user: actor } = await authenticateRequest(db, accessToken)
    requireRole(actor, [ROLES.ORG_ADMIN])

    const target = db.users.find((u) => u.id === targetUserId)
    if (!target) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'Target user not found.')
    }
    assertSameOrganization(actor.organizationId, target.organizationId, 'user record')
    if (target.id === actor.id && status !== 'active') {
      throw new ApiError(400, 'SELF_DEACTIVATION_BLOCKED', 'You cannot deactivate your own active admin account.')
    }

    target.status = status === 'active' ? 'active' : 'deactivated'
    if (target.status === 'deactivated') {
      const now = new Date().toISOString()
      db.sessions.forEach((s) => {
        if (s.userId === target.id && !s.revokedAt) {
          s.revokedAt = now
        }
      })
    }

    appendAudit(db, {
      organizationId: actor.organizationId,
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: target.status === 'active' ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      target: target.email,
    })
    saveMockDb(db)
    return { user: sanitizeUser(target) }
  },

  async updateOrganization(accessToken, { name, industry, sizeBand }) {
    const db = await ensureDb()
    const { user: actor, organization } = await authenticateRequest(db, accessToken)
    requireRole(actor, [ROLES.ORG_ADMIN])
    if (!name?.trim()) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Organization name is required.')
    }
    organization.name = name.trim()
    organization.industry = industry?.trim() || organization.industry
    organization.sizeBand = sizeBand || organization.sizeBand
    appendAudit(db, {
      organizationId: actor.organizationId,
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: 'ORG_SETTINGS_UPDATED',
      target: organization.name,
    })
    saveMockDb(db)
    return { organization }
  },

  async listAuditLogs(accessToken) {
    const db = await ensureDb()
    const { user } = await authenticateRequest(db, accessToken)
    requireRole(user, [ROLES.ORG_ADMIN])
    const logs = db.auditLogs.filter((l) => l.organizationId === user.organizationId)
    return { logs }
  },

  async probeCrossTenantUser(accessToken, foreignUserId) {
    const db = await ensureDb()
    const { user: actor } = await authenticateRequest(db, accessToken)
    const target = db.users.find((u) => u.id === foreignUserId)
    if (!target) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.')
    }
    assertSameOrganization(actor.organizationId, target.organizationId, 'user profile')
    return { user: sanitizeUser(target) }
  },
}

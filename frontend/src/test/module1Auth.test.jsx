import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../App'
import { AuthProvider } from '../context/AuthContext'
import { authService } from '../services/authService'
import { getStoredMailbox } from '../services/authStorage'

function renderAt(initialRoute = '/login') {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('Module 1 — Authentication, RBAC & Multi-Tenant Isolation', () => {
  it('registers a new organization as Org Admin and issues an email verification link', async () => {
    renderAt('/register')

    fireEvent.change(screen.getByLabelText(/organization name/i), { target: { value: 'Zenith Robotics' } })
    fireEvent.change(screen.getByLabelText(/admin full name/i), { target: { value: 'Zara Khan' } })
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'zara@zenithrobotics.ai' } })
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'StrongPass123' } })
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'StrongPass123' } })
    fireEvent.click(screen.getByRole('button', { name: /create organization/i }))

    await waitFor(() => {
      expect(screen.getByText(/welcome back, zara khan/i)).toBeInTheDocument()
    })
    expect(screen.getByText(/organization admin workspace/i)).toBeInTheDocument()

    const mailbox = getStoredMailbox()
    expect(mailbox.length).toBeGreaterThan(0)
    expect(mailbox[0].type).toBe('EMAIL_VERIFICATION')
  })

  it('blocks deactivated accounts from signing in', async () => {
    renderAt('/login')

    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'inactive@apexsystems.dev' } })
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'SkillPass!2026' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/deactivated/i)
    })
  })

  it('enforces RBAC by blocking employees from manager/admin routes', async () => {
    await authService.login({
      email: 'employee@apexsystems.dev',
      password: 'SkillPass!2026',
    })

    renderAt('/app/users')

    await waitFor(() => {
      expect(screen.getByText(/access restricted/i)).toBeInTheDocument()
    })
    expect(screen.queryByRole('link', { name: /users & access/i })).not.toBeInTheDocument()
  })

  it('enforces strict organization-level data isolation across tenants', async () => {
    await authService.login({
      email: 'admin@apexsystems.dev',
      password: 'SkillPass!2026',
    })

    const { users } = await authService.listOrgUsers()
    expect(users.every((u) => u.organizationId === 'org_apex')).toBe(true)
    expect(users.some((u) => u.email === 'admin@novacloud.io')).toBe(false)

    await expect(authService.probeCrossTenantUser('usr_nova_admin')).rejects.toMatchObject({
      status: 403,
      code: 'CROSS_TENANT_FORBIDDEN',
    })
  })

  it('allows an employee to view and revoke other active sessions', async () => {
    await authService.login({
      email: 'employee@apexsystems.dev',
      password: 'SkillPass!2026',
    })
    await authService.login({
      email: 'employee@apexsystems.dev',
      password: 'SkillPass!2026',
    })

    const before = await authService.listSessions()
    expect(before.sessions.length).toBe(2)

    const revoked = await authService.revokeOtherSessions()
    expect(revoked.revokedCount).toBe(1)

    const after = await authService.listSessions()
    expect(after.sessions.length).toBe(1)
    expect(after.sessions[0].isCurrent).toBe(true)
  })
})

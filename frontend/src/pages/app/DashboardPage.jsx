import {
  CheckCircle2,
  KeyRound,
  Lock,
  MonitorSmartphone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MANAGER_AND_ADMIN, ROLE_META, ROLES } from '../../constants/roles'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'

export function DashboardPage() {
  const { user, organization } = useAuth()
  const [sessionsCount, setSessionsCount] = useState(0)
  const [usersSummary, setUsersSummary] = useState({ total: 0, active: 0 })
  const [isolationResult, setIsolationResult] = useState(null)

  const isManagerOrAdmin = MANAGER_AND_ADMIN.includes(user?.role)
  const roleMeta = ROLE_META[user?.role]

  useEffect(() => {
    let mounted = true
    authService
      .listSessions()
      .then((res) => {
        if (mounted) setSessionsCount(res.sessions.length)
      })
      .catch(() => {})

    if (isManagerOrAdmin) {
      authService
        .listOrgUsers()
        .then((res) => {
          if (!mounted) return
          const active = res.users.filter((u) => u.status === 'active').length
          setUsersSummary({ total: res.users.length, active })
        })
        .catch(() => {})
    }
    return () => {
      mounted = false
    }
  }, [isManagerOrAdmin])

  async function runIsolationCheck() {
    const foreignId = organization?.id === 'org_novacloud' ? 'usr_apex_admin' : 'usr_nova_admin'
    try {
      await authService.probeCrossTenantUser(foreignId)
      setIsolationResult({ ok: false, text: 'Unexpected: cross-tenant read succeeded.' })
    } catch (err) {
      setIsolationResult({
        ok: true,
        text: `${err.status} ${err.code}: ${err.message}`,
      })
    }
  }

  return (
    <div className="smx-page-lg">
      <div className="smx-page-header">
        <div>
          <span className={`smx-badge ${roleMeta?.badgeClass}`}>{roleMeta?.label} Workspace</span>
          <h1 className="smx-page-title mt-2">Welcome back, {user?.fullName}</h1>
          <p className="smx-page-subtitle">
            {organization?.name} · {user?.jobTitle || 'Member'} ({user?.department || 'General'})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/app/profile" className="smx-btn-secondary">
            Profile & Password
          </Link>
          {user?.role === ROLES.ORG_ADMIN && (
            <Link to="/app/users" className="smx-btn-primary py-2">
              Manage Org Users
            </Link>
          )}
        </div>
      </div>

      <div className="smx-kpi-grid">
        <div className="smx-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Account Status</span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-bold capitalize text-slate-900">{user?.status}</p>
          <p className="mt-1 text-xs text-slate-500">
            Email: {user?.emailVerified ? 'Verified' : 'Pending verification'}
          </p>
        </div>

        <div className="smx-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active Sessions</span>
            <MonitorSmartphone className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900">{sessionsCount}</p>
          <Link to="/app/sessions" className="mt-1 inline-block text-xs font-medium text-indigo-600 hover:underline">
            Review & revoke sessions
          </Link>
        </div>

        <div className="smx-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Tenant Scope</span>
            <ShieldCheck className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 truncate text-xl font-bold text-slate-900">{organization?.name}</p>
          <p className="mt-1 text-xs text-slate-500">ID: {organization?.id}</p>
        </div>

        <div className="smx-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {isManagerOrAdmin ? 'Organization Accounts' : 'Role Permissions'}
            </span>
            {isManagerOrAdmin ? (
              <Users className="h-4 w-4 text-violet-600" />
            ) : (
              <KeyRound className="h-4 w-4 text-violet-600" />
            )}
          </div>
          {isManagerOrAdmin ? (
            <>
              <p className="mt-2 text-xl font-bold text-slate-900">{usersSummary.total}</p>
              <p className="mt-1 text-xs text-slate-500">{usersSummary.active} active in tenant</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-xl font-bold text-slate-900">Employee</p>
              <p className="mt-1 text-xs text-slate-500">Scoped to personal workspace</p>
            </>
          )}
        </div>
      </div>

      <div className="smx-two-col">
        <section className="smx-card">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">Module 1 Security & Isolation Check</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Verify that an authenticated user in <strong>{organization?.name}</strong> cannot query a user record
            belonging to another tenant by tampering with an API ID.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={runIsolationCheck} className="smx-btn-dark text-xs">
              Simulate Cross-Tenant Request
            </button>
            <Link to="/org/foreign-tenant-probe/settings" className="smx-btn-secondary text-xs">
              Test Foreign Org URL Guard
            </Link>
          </div>

          {isolationResult && (
            <div className={`mt-4 text-xs ${isolationResult.ok ? 'smx-alert-success' : 'smx-alert-error'}`}>
              {isolationResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span>{isolationResult.text}</span>
            </div>
          )}
        </section>

        <section className="smx-card">
          <h2 className="text-base font-semibold text-slate-900">Module 1 Checklist & Next Step</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Organization registration & email verification lifecycle</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>JWT access + refresh session management & password reset</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>RBAC across Organization Admin, Team Manager & Employee</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Account activation, deactivation & organization-level isolation</span>
            </li>
          </ul>
          <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            Next in roadmap: <strong>Module 2 — Organization & Team Management</strong> (departments, teams,
            manager assignment, and email invitations).
          </p>
        </section>
      </div>
    </div>
  )
}

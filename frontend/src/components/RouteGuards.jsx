import { Lock, ShieldAlert } from 'lucide-react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { ROLE_META } from '../constants/roles'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
        <div className="flex flex-col items-center gap-3">
          <div className="smx-spinner" />
          <p className="text-sm font-medium">Verifying session & tenant context...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return children
}

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return null
  if (isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />
  }
  return children
}

export function RoleRoute({ allowedRoles, children }) {
  const { user } = useAuth()

  if (!user || !allowedRoles.includes(user.role)) {
    const currentRoleLabel = user ? ROLE_META[user.role]?.label || user.role : 'Guest'
    return (
      <div className="mx-auto max-w-xl smx-card border-rose-200 p-8">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <span className="smx-badge smx-badge-inactive">
              <Lock className="h-3 w-3" /> 403 · Role-Based Access Control
            </span>
            <h2 className="text-lg font-semibold text-slate-900">Access Restricted</h2>
            <p className="text-sm text-slate-600">
              Your current role (<span className="font-medium text-slate-800">{currentRoleLabel}</span>) does not have
              permission to view this workspace section. In production, the FastAPI backend independently enforces this
              permission on every endpoint.
            </p>
            <div className="pt-2">
              <Link to="/app/dashboard" className="smx-btn-dark">
                Return to My Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return children
}

export function TenantScopedRoute({ children }) {
  const { orgSlug } = useParams()
  const { organization } = useAuth()

  if (orgSlug && organization && orgSlug !== organization.slug) {
    return (
      <div className="mx-auto max-w-xl smx-card border-amber-200 p-8">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <span className="smx-badge smx-badge-pending">403 · Organization Isolation Guard</span>
            <h2 className="text-lg font-semibold text-slate-900">Cross-Tenant Access Blocked</h2>
            <p className="text-sm text-slate-600">
              You attempted to access organization <code className="rounded bg-slate-100 px-1.5 py-0.5">{orgSlug}</code>,
              but your authenticated session belongs strictly to{' '}
              <span className="font-semibold text-slate-900">{organization.name}</span>.
            </p>
            <div className="pt-2">
              <Link to="/app/dashboard" className="smx-btn-dark">
                Back to {organization.name}
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return children
}

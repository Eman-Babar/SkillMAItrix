import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  FolderKanban,
  GitCompareArrows,
  GraduationCap,
  Grid3X3,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorSmartphone,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  UserCog,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ROLE_META, WORKSPACE_NAV } from '../constants/roles'
import { useAuth } from '../context/AuthContext'

const ICONS = {
  LayoutDashboard,
  Users,
  Building2,
  Award,
  BookOpen,
  CheckCircle2,
  Grid3X3,
  FolderKanban,
  GitCompareArrows,
  ShieldAlert,
  Sliders,
  GraduationCap,
  BarChart3,
  UserCog,
  MonitorSmartphone,
  ShieldCheck,
}

export function AppShell() {
  const { user, organization, logout, resendVerification } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [resendMsg, setResendMsg] = useState('')

  const roleMeta = ROLE_META[user?.role] || { label: user?.role, badgeClass: '' }

  const visibleSections = WORKSPACE_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.includes(user?.role)),
  })).filter((group) => group.items.length > 0)

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  async function handleResendVerification() {
    const res = await resendVerification()
    setResendMsg(res.message)
  }

  const sidebarContent = (
    <div className="smx-sidebar-panel">
      <div className="smx-sidebar-header">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-sm font-bold text-white">
            SM
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">SkillMAItrix</p>
            <p className="truncate text-xs text-slate-400">{organization?.name}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="smx-sidebar-nav">
        {visibleSections.map((group) => (
          <div key={group.section}>
            <p className="smx-sidebar-section-title">{group.section}</p>
            <ul className="mt-1.5 space-y-1">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon] || LayoutDashboard
                const isPreview = item.moduleNumber > 1
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) => `smx-nav-link ${isActive ? 'smx-nav-link-active' : ''}`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {isPreview && <span className="smx-nav-module-tag">M{item.moduleNumber}</span>}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="smx-sidebar-footer">
        <div className="smx-sidebar-user-card">
          <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
          <span className={`smx-badge mt-2 ${roleMeta.badgeClass}`}>{roleMeta.label}</span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="smx-shell">
      <aside className="smx-sidebar-desktop">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-50 w-72 max-w-full">{sidebarContent}</div>
        </div>
      )}

      <div className="smx-shell-main-wrap">
        <header className="smx-topbar">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-800">{organization?.name}</span>
              <span>/</span>
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                {organization?.slug}
              </code>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 sm:inline-flex">
              Tenant ID: {organization?.id}
            </span>
          </div>
        </header>

        {user && !user.emailVerified && (
          <div className="smx-verify-banner">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Your email address <strong>{user.email}</strong> is not verified yet.
                </span>
                {resendMsg && <span className="font-medium text-emerald-700">({resendMsg})</span>}
              </div>
              <button
                type="button"
                onClick={handleResendVerification}
                className="rounded-lg bg-amber-900 px-3 py-1 font-semibold text-white hover:bg-amber-800"
              >
                Resend verification link
              </button>
            </div>
          </div>
        )}

        <main className="smx-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

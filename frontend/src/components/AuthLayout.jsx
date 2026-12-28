import { Layers, ShieldCheck, Users } from 'lucide-react'

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="smx-auth-page">
      <aside className="smx-auth-aside">
        <div>
          <div className="smx-auth-brand">
            <div className="smx-auth-logo">SM</div>
            <div>
              <span className="text-xl font-bold tracking-tight">SkillMAItrix</span>
              <p className="text-xs text-slate-400">Workforce Skills Intelligence</p>
            </div>
          </div>

          <div className="mt-14 space-y-6">
            <h1 className="text-3xl font-semibold leading-tight text-white">
              Multi-tenant skills intelligence built for engineering resilience.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Know who holds verified capabilities, expose single-point skill dependencies before they block delivery,
              and keep every organization&apos;s workforce data strictly isolated.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            <div className="smx-auth-feature">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" />
              <div>
                <p className="text-sm font-medium text-white">Tenant-Isolated by Design</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Every user, session, and audit record is scoped strictly to your organization.
                </p>
              </div>
            </div>
            <div className="smx-auth-feature">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-medium text-white">Role-Based Workspaces</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Dedicated governance for Organization Admins, Team Managers, and Employees.
                </p>
              </div>
            </div>
            <div className="smx-auth-feature">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-medium text-white">Session & Verification Lifecycle</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  JWT access tokens backed by revocable refresh sessions and audit logging.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">Module 1 · Authentication, RBAC & Multi-Tenant Foundation</p>
      </aside>

      <main className="smx-auth-main">
        <div className="smx-auth-container">
          <div className="smx-auth-mobile-brand">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              SM
            </div>
            <span className="text-lg font-bold text-slate-900">SkillMAItrix</span>
          </div>

          <div className="smx-card-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
              {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}

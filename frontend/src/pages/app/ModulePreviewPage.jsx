import { Layers } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ModulePreviewPage({ title, moduleNumber, description }) {
  return (
    <div className="mx-auto max-w-2xl smx-card p-8">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
          <Layers className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <span className="smx-badge smx-badge-admin">Scheduled for Module {moduleNumber}</span>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{description}</p>
          <p className="text-xs text-slate-500">
            Access to this route is already protected by Module 1&apos;s authentication, RBAC role guards, and tenant
            isolation.
          </p>
          <div className="pt-2">
            <Link to="/app/dashboard" className="smx-btn-dark text-xs">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

import { Building2, CheckCircle2, History } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'

export function OrgSettingsAuditPage() {
  const { organization, updateOrganization } = useAuth()
  const [form, setForm] = useState({
    name: organization?.name || '',
    industry: organization?.industry || '',
    sizeBand: organization?.sizeBand || '10-50',
  })
  const [savedMsg, setSavedMsg] = useState('')
  const [logs, setLogs] = useState([])

  useEffect(() => {
    authService
      .listAuditLogs()
      .then((res) => setLogs(res.logs))
      .catch(() => {})
  }, [])

  async function handleSave(e) {
    e.preventDefault()
    await updateOrganization(form)
    setSavedMsg('Organization profile updated.')
    const res = await authService.listAuditLogs()
    setLogs(res.logs)
  }

  return (
    <div className="smx-page-lg max-w-5xl">
      <div>
        <h1 className="smx-page-title">Organization Settings & Security Audit Logs</h1>
        <p className="smx-page-subtitle">
          Admin-only tenant configuration and security event trail for {organization?.name}.
        </p>
      </div>

      <section className="smx-card">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Organization Identity</h2>
        </div>

        <form onSubmit={handleSave} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="settings-org-name" className="smx-label">
              Organization name
            </label>
            <input
              id="settings-org-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="smx-input"
            />
          </div>
          <div>
            <label htmlFor="settings-industry" className="smx-label">
              Industry
            </label>
            <input
              id="settings-industry"
              type="text"
              value={form.industry}
              onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
              className="smx-input"
            />
          </div>
          <div>
            <label htmlFor="settings-size" className="smx-label">
              Company size
            </label>
            <select
              id="settings-size"
              value={form.sizeBand}
              onChange={(e) => setForm((p) => ({ ...p, sizeBand: e.target.value }))}
              className="smx-select mt-1 w-full"
            >
              <option value="1-10">1 - 10</option>
              <option value="10-50">10 - 50</option>
              <option value="50-200">50 - 200</option>
              <option value="200+">200+</option>
            </select>
          </div>
          <div className="flex items-center gap-3 sm:col-span-3">
            <button type="submit" className="smx-btn-primary py-2">
              Save organization settings
            </button>
            {savedMsg && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {savedMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      <section className="smx-table-shell">
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
          <History className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Tenant Audit Log</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="smx-table text-xs">
            <thead className="smx-thead">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((entry) => (
                <tr key={entry.id}>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </td>
                  <td className="px-5 py-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                      {entry.action}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-700">{entry.actorEmail}</td>
                  <td className="px-5 py-3 text-slate-600">{entry.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

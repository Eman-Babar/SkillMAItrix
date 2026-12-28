import { Laptop, LogOut, ShieldCheck, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'

export function SessionsPage() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadSessions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await authService.listSessions()
      setSessions(res.sessions)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  async function handleRevoke(session) {
    if (session.isCurrent) {
      await logout()
      navigate('/login', { replace: true })
      return
    }
    await authService.revokeSession(session.id)
    setMessage('Session revoked.')
    await loadSessions()
  }

  async function handleRevokeOthers() {
    const res = await authService.revokeOtherSessions()
    setMessage(`Revoked ${res.revokedCount} other session(s).`)
    await loadSessions()
  }

  return (
    <div className="smx-page-md">
      <div className="smx-page-header">
        <div>
          <h1 className="smx-page-title">Active Sessions</h1>
          <p className="smx-page-subtitle">
            Refresh-token sessions currently authorized for your account. Revoking a session blocks future token
            refresh immediately.
          </p>
        </div>

        {sessions.length > 1 && (
          <button type="button" onClick={handleRevokeOthers} className="smx-btn-danger-outline">
            <LogOut className="h-4 w-4" />
            <span>Revoke all other sessions</span>
          </button>
        )}
      </div>

      {message && <div className="smx-alert-success">{message}</div>}

      <div className="smx-table-shell">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading active sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No active sessions found.</div>
        ) : (
          <ul className="smx-session-list">
            {sessions.map((session) => (
              <li key={session.id} className="smx-session-row">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700">
                    <Laptop className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{session.deviceLabel}</p>
                      {session.isCurrent && (
                        <span className="smx-badge smx-badge-active text-[11px]">
                          <ShieldCheck className="h-3 w-3" /> Current session
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      IP: {session.ipAddress} · Session ID: <code>{session.id}</code>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Signed in {new Date(session.createdAt).toLocaleString()} · Last active{' '}
                      {new Date(session.lastActiveAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRevoke(session)}
                  className="smx-btn-secondary px-3 py-1.5 text-xs hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{session.isCurrent ? 'Sign out' : 'Revoke'}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

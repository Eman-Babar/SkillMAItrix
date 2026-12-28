import { AlertCircle, ArrowRight, KeyRound, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { useAuth } from '../../context/AuthContext'

const DEMO_ACCOUNTS = [
  { label: 'Apex · Org Admin', email: 'admin@apexsystems.dev', tag: 'Admin' },
  { label: 'Apex · Team Manager', email: 'manager@apexsystems.dev', tag: 'Manager' },
  { label: 'Apex · Employee', email: 'employee@apexsystems.dev', tag: 'Employee' },
  { label: 'Apex · Deactivated', email: 'inactive@apexsystems.dev', tag: 'Blocked' },
  { label: 'NovaCloud · Org 2 Admin', email: 'admin@novacloud.io', tag: 'Tenant 2' },
]

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/app/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email, password })
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemo(demoEmail) {
    setEmail(demoEmail)
    setPassword('SkillPass!2026')
    setError('')
  }

  return (
    <AuthLayout
      title="Sign in to SkillMAItrix"
      subtitle="Access your organization's skills intelligence workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="smx-alert-error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="smx-label-md">
            Work email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="smx-input-icon"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="smx-label-md">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="smx-input-icon"
            />
          </div>
        </div>

        <button type="submit" disabled={submitting} className="smx-btn-primary w-full">
          <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="smx-demo-box">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
          <span>Demo Accounts (password: SkillPass!2026)</span>
        </div>
        <div className="smx-demo-grid">
          {DEMO_ACCOUNTS.map((acct) => (
            <button key={acct.email} type="button" onClick={() => fillDemo(acct.email)} className="smx-demo-btn">
              <span className="truncate font-medium">{acct.label}</span>
              <span className="ml-1.5 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                {acct.tag}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-slate-600">
        Setting up a new company?{' '}
        <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Register your organization
        </Link>
      </p>
    </AuthLayout>
  )
}

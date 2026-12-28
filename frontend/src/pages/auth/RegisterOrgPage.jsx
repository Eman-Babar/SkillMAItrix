import { AlertCircle, Building2, Check, Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { useAuth } from '../../context/AuthContext'

export function RegisterOrgPage() {
  const { registerOrganization } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    organizationName: '',
    industry: 'Software & Cloud Engineering',
    sizeBand: '10-50',
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const passwordChecks = [
    { label: 'At least 8 characters', ok: form.password.length >= 8 },
    { label: 'Contains uppercase & lowercase', ok: /[a-z]/.test(form.password) && /[A-Z]/.test(form.password) },
    { label: 'Contains a number', ok: /\d/.test(form.password) },
  ]

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!passwordChecks.every((c) => c.ok)) {
      setError('Please satisfy all password strength requirements.')
      return
    }

    setSubmitting(true)
    try {
      await registerOrganization({
        organizationName: form.organizationName,
        industry: form.industry,
        sizeBand: form.sizeBand,
        fullName: form.fullName,
        email: form.email,
        password: form.password,
      })
      navigate('/app/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Organization registration failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Register your organization"
      subtitle="Creates a dedicated multi-tenant workspace and your initial Organization Admin account."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="smx-alert-error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="org-name" className="smx-label-md">
            Organization name
          </label>
          <div className="relative mt-1.5">
            <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="org-name"
              type="text"
              required
              value={form.organizationName}
              onChange={(e) => updateField('organizationName', e.target.value)}
              placeholder="Acme Engineering Ltd."
              className="smx-input-icon"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="org-industry" className="smx-label-md">
              Industry
            </label>
            <input
              id="org-industry"
              type="text"
              value={form.industry}
              onChange={(e) => updateField('industry', e.target.value)}
              className="smx-input mt-1.5 py-2.5"
            />
          </div>
          <div>
            <label htmlFor="org-size" className="smx-label-md">
              Team size
            </label>
            <select
              id="org-size"
              value={form.sizeBand}
              onChange={(e) => updateField('sizeBand', e.target.value)}
              className="smx-select mt-1.5 w-full py-2.5"
            >
              <option value="1-10">1 - 10</option>
              <option value="10-50">10 - 50</option>
              <option value="50-200">50 - 200</option>
              <option value="200+">200+</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="admin-name" className="smx-label-md">
            Admin full name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-name"
              type="text"
              required
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="Amina Tariq"
              className="smx-input-icon"
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-email" className="smx-label-md">
            Work email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="amina@acme.dev"
              className="smx-input-icon"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="smx-label-md">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-password"
                type="password"
                required
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                className="smx-input-icon"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-confirm" className="smx-label-md">
              Confirm password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-confirm"
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                className="smx-input-icon"
              />
            </div>
          </div>
        </div>

        <ul className="smx-pw-checklist">
          {passwordChecks.map((check) => (
            <li
              key={check.label}
              className={`flex items-center gap-2 ${check.ok ? 'text-emerald-700' : 'text-slate-500'}`}
            >
              <Check className={`h-3.5 w-3.5 ${check.ok ? 'opacity-100' : 'opacity-30'}`} />
              <span>{check.label}</span>
            </li>
          ))}
        </ul>

        <button type="submit" disabled={submitting} className="smx-btn-primary w-full">
          {submitting ? 'Creating organization...' : 'Create Organization & Admin Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

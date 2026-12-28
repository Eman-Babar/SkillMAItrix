import { CheckCircle2, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { useAuth } from '../../context/AuthContext'

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [submittedMessage, setSubmittedMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await requestPasswordReset(email)
      setSubmittedMessage(res.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your work email and we'll issue a single-use password reset link."
    >
      {submittedMessage ? (
        <div className="space-y-4">
          <div className="smx-alert-success">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Reset instructions processed</p>
              <p className="mt-1">{submittedMessage}</p>
              <p className="mt-2 text-xs text-emerald-700">
                In local dev mode, click <strong>Dev Mail Preview</strong> in the bottom-right corner to open the reset
                link.
              </p>
            </div>
          </div>
          <Link to="/login" className="smx-btn-dark w-full text-center">
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="smx-label-md">
              Work email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="smx-input-icon"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="smx-btn-primary w-full">
            {submitting ? 'Sending reset link...' : 'Send password reset link'}
          </button>

          <p className="text-center text-sm text-slate-600">
            Remembered it?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}

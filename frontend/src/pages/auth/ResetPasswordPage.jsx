import { AlertCircle, CheckCircle2, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { authService } from '../../services/authService'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!token) {
      setError('Missing password reset token.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const res = await authService.resetPassword({ token, newPassword })
      setSuccess(res.message)
    } catch (err) {
      setError(err.message || 'Unable to reset password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Completing your reset revokes all existing sessions for security."
    >
      {success ? (
        <div className="space-y-4">
          <div className="smx-alert-success">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Password updated</p>
              <p className="mt-0.5">{success}</p>
            </div>
          </div>
          <Link to="/login" className="smx-btn-primary w-full text-center">
            Sign in with new password
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="smx-alert-error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="reset-new-pw" className="smx-label-md">
              New password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reset-new-pw"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="smx-input-icon"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm-pw" className="smx-label-md">
              Confirm new password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reset-confirm-pw"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="smx-input-icon"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="smx-btn-primary w-full">
            {submitting ? 'Updating password...' : 'Reset password'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

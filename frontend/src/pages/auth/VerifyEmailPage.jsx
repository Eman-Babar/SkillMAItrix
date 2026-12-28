import { AlertCircle, CheckCircle2, MailCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'
import { useAuth } from '../../context/AuthContext'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const { verifyEmail, isAuthenticated } = useAuth()

  const [status, setStatus] = useState(token ? 'verifying' : 'missing')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    verifyEmail(token)
      .then((res) => {
        if (!active) return
        setStatus('verified')
        setMessage(res.message || 'Your email address has been verified.')
      })
      .catch((err) => {
        if (!active) return
        setStatus('error')
        setMessage(err.message || 'Verification failed or token expired.')
      })
    return () => {
      active = false
    }
  }, [token, verifyEmail])

  return (
    <AuthLayout
      title="Email verification"
      subtitle="Confirming ownership of your SkillMAItrix account email."
    >
      {status === 'verifying' && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="smx-spinner" />
          <p className="text-sm text-slate-600">Verifying your token...</p>
        </div>
      )}

      {status === 'verified' && (
        <div className="space-y-4">
          <div className="smx-alert-success">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Email verified</p>
              <p className="mt-0.5">{message}</p>
            </div>
          </div>
          <Link to={isAuthenticated ? '/app/dashboard' : '/login'} className="smx-btn-primary w-full text-center">
            {isAuthenticated ? 'Continue to Workspace' : 'Sign in'}
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-4">
          <div className="smx-alert-error">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Verification unsuccessful</p>
              <p className="mt-0.5">{message}</p>
            </div>
          </div>
          <Link to={isAuthenticated ? '/app/dashboard' : '/login'} className="smx-btn-secondary w-full text-center">
            Back to {isAuthenticated ? 'Dashboard' : 'Login'}
          </Link>
        </div>
      )}

      {status === 'missing' && (
        <div className="space-y-4">
          <div className="smx-alert-warning">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              No verification token was found in this link. Open the link from your verification email or Dev Mail
              Preview.
            </p>
          </div>
          <Link to="/login" className="smx-btn-dark w-full text-center">
            Return to Sign In
          </Link>
        </div>
      )}
    </AuthLayout>
  )
}

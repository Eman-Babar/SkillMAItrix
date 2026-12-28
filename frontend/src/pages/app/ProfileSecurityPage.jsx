import { AlertCircle, CheckCircle2, Lock, MailCheck, User } from 'lucide-react'
import { useState } from 'react'
import { ROLE_META } from '../../constants/roles'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'

export function ProfileSecurityPage() {
  const { user, organization, updateProfile, resendVerification } = useAuth()

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    jobTitle: user?.jobTitle || '',
    department: user?.department || '',
  })
  const [profileMsg, setProfileMsg] = useState('')
  const [profileErr, setProfileErr] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [pwMsg, setPwMsg] = useState('')
  const [pwErr, setPwErr] = useState('')
  const [savingPw, setSavingPw] = useState(false)
  const [verifyMsg, setVerifyMsg] = useState('')

  async function handleProfileSubmit(e) {
    e.preventDefault()
    setProfileErr('')
    setProfileMsg('')
    setSavingProfile(true)
    try {
      await updateProfile(profileForm)
      setProfileMsg('Profile details saved.')
    } catch (err) {
      setProfileErr(err.message || 'Unable to update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    setPwErr('')
    setPwMsg('')
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwErr('New passwords do not match.')
      return
    }
    setSavingPw(true)
    try {
      const res = await authService.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      setPwMsg(res.message)
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPwErr(err.message || 'Unable to change password.')
    } finally {
      setSavingPw(false)
    }
  }

  async function handleResend() {
    const res = await resendVerification()
    setVerifyMsg(res.message)
  }

  const roleMeta = ROLE_META[user?.role]

  return (
    <div className="smx-page-md">
      <div>
        <h1 className="smx-page-title">Profile & Security</h1>
        <p className="smx-page-subtitle">Manage your personal details, email verification status, and password.</p>
      </div>

      <div className="smx-two-col">
        <section className="smx-card">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">Personal Profile</h2>
          </div>

          <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
            {profileErr && (
              <div className="smx-alert-error text-xs">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{profileErr}</span>
              </div>
            )}
            {profileMsg && (
              <div className="smx-alert-success text-xs">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{profileMsg}</span>
              </div>
            )}

            <div>
              <label htmlFor="prof-name" className="smx-label">
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                className="smx-input"
              />
            </div>

            <div>
              <label htmlFor="prof-title" className="smx-label">
                Job title
              </label>
              <input
                id="prof-title"
                type="text"
                value={profileForm.jobTitle}
                onChange={(e) => setProfileForm((p) => ({ ...p, jobTitle: e.target.value }))}
                className="smx-input"
              />
            </div>

            <div>
              <label htmlFor="prof-dept" className="smx-label">
                Department
              </label>
              <input
                id="prof-dept"
                type="text"
                value={profileForm.department}
                onChange={(e) => setProfileForm((p) => ({ ...p, department: e.target.value }))}
                className="smx-input"
              />
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <p>
                <strong>Organization:</strong> {organization?.name}
              </p>
              <p className="mt-1">
                <strong>Assigned role:</strong> {roleMeta?.label}
              </p>
            </div>

            <button type="submit" disabled={savingProfile} className="smx-btn-primary py-2">
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </section>

        <div className="space-y-6">
          <section className="smx-card">
            <div className="flex items-center gap-2.5">
              <MailCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Email Verification</h2>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-800">{user?.email}</p>
                <p className="text-xs text-slate-500">
                  {user?.emailVerified ? 'Verified account email' : 'Verification pending'}
                </p>
              </div>
              <span className={`smx-badge ${user?.emailVerified ? 'smx-badge-active' : 'smx-badge-pending'}`}>
                {user?.emailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
            {!user?.emailVerified && (
              <div className="mt-4 space-y-2">
                <button type="button" onClick={handleResend} className="smx-btn-secondary text-xs">
                  Send verification link
                </button>
                {verifyMsg && <p className="text-xs text-emerald-700">{verifyMsg}</p>}
              </div>
            )}
          </section>

          <section className="smx-card">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
            </div>

            <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-3">
              {pwErr && (
                <div className="smx-alert-error text-xs">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{pwErr}</span>
                </div>
              )}
              {pwMsg && (
                <div className="smx-alert-success text-xs">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{pwMsg}</span>
                </div>
              )}

              <div>
                <label htmlFor="pw-current" className="smx-label">
                  Current password
                </label>
                <input
                  id="pw-current"
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  className="smx-input"
                />
              </div>

              <div>
                <label htmlFor="pw-new" className="smx-label">
                  New password
                </label>
                <input
                  id="pw-new"
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                  className="smx-input"
                />
              </div>

              <div>
                <label htmlFor="pw-confirm" className="smx-label">
                  Confirm new password
                </label>
                <input
                  id="pw-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  className="smx-input"
                />
              </div>

              <button type="submit" disabled={savingPw} className="smx-btn-dark">
                {savingPw ? 'Updating...' : 'Update password'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}

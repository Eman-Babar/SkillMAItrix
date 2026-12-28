import { AlertCircle, CheckCircle2, Search, Shield, UserCheck, UserPlus, UserX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ROLE_META, ROLES } from '../../constants/roles'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'

export function UsersAccessPage() {
  const { user: currentUser, organization, syncMailbox } = useAuth()
  const isOrgAdmin = currentUser?.role === ROLES.ORG_ADMIN

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [showAdd, setShowAdd] = useState(false)
  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    role: ROLES.EMPLOYEE,
    jobTitle: '',
    department: '',
  })

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await authService.listOrgUsers()
      setUsers(res.users)
    } catch (err) {
      setError(err.message || 'Unable to load organization users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      if (!q) return true
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q)
      )
    })
  }, [users, search, roleFilter, statusFilter])

  async function handleCreateUser(e) {
    e.preventDefault()
    setError('')
    setFeedback('')
    try {
      const res = await authService.createOrgUser(newUser)
      setFeedback(`Account created for ${res.user.email} (temporary password: SkillPass!2026).`)
      setNewUser({ fullName: '', email: '', role: ROLES.EMPLOYEE, jobTitle: '', department: '' })
      setShowAdd(false)
      syncMailbox()
      await loadUsers()
    } catch (err) {
      setError(err.message || 'Failed to create user.')
    }
  }

  async function handleRoleChange(targetUser, nextRole) {
    setError('')
    setFeedback('')
    try {
      await authService.updateOrgUserRole(targetUser.id, nextRole)
      setFeedback(`Updated role for ${targetUser.fullName} to ${ROLE_META[nextRole]?.label}.`)
      await loadUsers()
    } catch (err) {
      setError(err.message || 'Failed to update role.')
    }
  }

  async function handleToggleStatus(targetUser) {
    setError('')
    setFeedback('')
    const nextStatus = targetUser.status === 'active' ? 'deactivated' : 'active'
    try {
      await authService.setOrgUserStatus(targetUser.id, nextStatus)
      setFeedback(
        `${targetUser.fullName} is now ${nextStatus === 'active' ? 'active' : 'deactivated (sessions revoked)'}.`,
      )
      await loadUsers()
    } catch (err) {
      setError(err.message || 'Failed to update account status.')
    }
  }

  return (
    <div className="smx-page-lg">
      <div className="smx-page-header">
        <div>
          <h1 className="smx-page-title">Users & Access Management</h1>
          <p className="smx-page-subtitle">
            Accounts scoped strictly to <strong>{organization?.name}</strong>.{' '}
            {isOrgAdmin
              ? 'As Organization Admin, you can provision accounts, change roles, and activate or deactivate users.'
              : 'Team Managers can view organization members; role and activation changes require Organization Admin.'}
          </p>
        </div>

        {isOrgAdmin && (
          <button type="button" onClick={() => setShowAdd((prev) => !prev)} className="smx-btn-primary py-2">
            <UserPlus className="h-4 w-4" />
            <span>{showAdd ? 'Cancel' : 'Provision User'}</span>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="smx-alert-error">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="smx-alert-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {showAdd && isOrgAdmin && (
        <form onSubmit={handleCreateUser} className="smx-card space-y-4 border-indigo-200">
          <h2 className="text-base font-semibold text-slate-900">Add Member to {organization?.name}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="add-name" className="smx-label">
                Full name
              </label>
              <input
                id="add-name"
                type="text"
                required
                value={newUser.fullName}
                onChange={(e) => setNewUser((p) => ({ ...p, fullName: e.target.value }))}
                className="smx-input"
              />
            </div>
            <div>
              <label htmlFor="add-email" className="smx-label">
                Work email
              </label>
              <input
                id="add-email"
                type="email"
                required
                value={newUser.email}
                onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                className="smx-input"
              />
            </div>
            <div>
              <label htmlFor="add-role" className="smx-label">
                Role
              </label>
              <select
                id="add-role"
                value={newUser.role}
                onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                className="smx-select mt-1 w-full"
              >
                <option value={ROLES.EMPLOYEE}>Employee</option>
                <option value={ROLES.TEAM_MANAGER}>Team Manager</option>
                <option value={ROLES.ORG_ADMIN}>Organization Admin</option>
              </select>
            </div>
            <div>
              <label htmlFor="add-title" className="smx-label">
                Job title
              </label>
              <input
                id="add-title"
                type="text"
                value={newUser.jobTitle}
                onChange={(e) => setNewUser((p) => ({ ...p, jobTitle: e.target.value }))}
                placeholder="Backend Engineer"
                className="smx-input"
              />
            </div>
            <div>
              <label htmlFor="add-dept" className="smx-label">
                Department
              </label>
              <input
                id="add-dept"
                type="text"
                value={newUser.department}
                onChange={(e) => setNewUser((p) => ({ ...p, department: e.target.value }))}
                placeholder="Platform Engineering"
                className="smx-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="smx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="smx-btn-primary py-2">
              Create Account
            </button>
          </div>
        </form>
      )}

      <div className="smx-filter-bar">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or department..."
            className="smx-input-icon py-2 pl-9"
          />
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="smx-select"
        >
          <option value="all">All roles</option>
          <option value={ROLES.ORG_ADMIN}>Organization Admin</option>
          <option value={ROLES.TEAM_MANAGER}>Team Manager</option>
          <option value={ROLES.EMPLOYEE}>Employee</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="smx-select"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
        </select>
      </div>

      <div className="smx-table-shell">
        <div className="overflow-x-auto">
          <table className="smx-table">
            <thead className="smx-thead">
              <tr>
                <th className="smx-th">Member</th>
                <th className="smx-th">Department / Title</th>
                <th className="smx-th">Role</th>
                <th className="smx-th">Verification</th>
                <th className="smx-th">Status</th>
                {isOrgAdmin && <th className="smx-th text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    Loading organization accounts...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No users match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((member) => {
                  const meta = ROLE_META[member.role]
                  const isSelf = member.id === currentUser?.id
                  return (
                    <tr key={member.id} className="hover:bg-slate-50/70">
                      <td className="smx-td">
                        <p className="font-semibold text-slate-900">
                          {member.fullName}{' '}
                          {isSelf && <span className="text-xs font-normal text-indigo-600">(You)</span>}
                        </p>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </td>
                      <td className="smx-td text-xs text-slate-600">
                        <p className="font-medium text-slate-800">{member.department || '—'}</p>
                        <p>{member.jobTitle || '—'}</p>
                      </td>
                      <td className="smx-td">
                        {isOrgAdmin && !isSelf ? (
                          <select
                            aria-label={`Role for ${member.fullName}`}
                            value={member.role}
                            onChange={(e) => handleRoleChange(member, e.target.value)}
                            className="smx-select px-2.5 py-1 text-xs font-medium"
                          >
                            <option value={ROLES.ORG_ADMIN}>Organization Admin</option>
                            <option value={ROLES.TEAM_MANAGER}>Team Manager</option>
                            <option value={ROLES.EMPLOYEE}>Employee</option>
                          </select>
                        ) : (
                          <span className={`smx-badge ${meta?.badgeClass}`}>
                            <Shield className="h-3 w-3" />
                            {meta?.label}
                          </span>
                        )}
                      </td>
                      <td className="smx-td">
                        <span className={`smx-badge ${member.emailVerified ? 'smx-badge-active' : 'smx-badge-pending'}`}>
                          {member.emailVerified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="smx-td">
                        <span
                          className={`smx-badge capitalize ${
                            member.status === 'active' ? 'smx-badge-active' : 'smx-badge-inactive'
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>
                      {isOrgAdmin && (
                        <td className="smx-td text-right">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleStatus(member)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                              member.status === 'active'
                                ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            {member.status === 'active' ? (
                              <>
                                <UserX className="h-3.5 w-3.5" />
                                <span>Deactivate</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

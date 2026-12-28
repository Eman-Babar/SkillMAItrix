import { ExternalLink, Mail, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function DevMailDrawer() {
  const { devMailbox, clearMailbox } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  if (!devMailbox.length) return null

  return (
    <div className="smx-dev-mail-wrap">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="smx-dev-mail-trigger">
          <Mail className="h-4 w-4" />
          <span>Dev Mail Preview ({devMailbox.length})</span>
        </button>
      ) : (
        <div className="smx-dev-mail-panel">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-indigo-600" />
              <span className="text-sm font-semibold text-slate-900">Dev Mail Preview (Local)</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearMailbox}
                title="Clear simulated emails"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close dev mailbox"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-72 space-y-2.5 overflow-y-auto p-3">
            {devMailbox.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">{item.subject}</span>
                  <span className="shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {item.type === 'PASSWORD_RESET' ? 'RESET' : 'VERIFY'}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">To: {item.to}</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    navigate(item.linkPath)
                  }}
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <span>Open action link</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

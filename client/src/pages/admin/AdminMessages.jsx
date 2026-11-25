import { useState } from 'react'
import { MessageSquare } from 'lucide-react'
import api from '../../api/axios'
import AdminDeleteDialog from '../../components/AdminDeleteDialog'
import Conversation from '../../components/Conversation'
import EmptyState from '../../components/EmptyState'
import ReplyForm from '../../components/ReplyForm'
import useAdminList from '../../hooks/useAdminList'

const when = (d) => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

export default function AdminMessages() {
  const { items, setItems, loading, error } = useAdminList('/messages', 'messages')
  const [open, setOpen] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const toggle = (m) => {
    setOpen(open === m._id ? null : m._id)
    if (!m.read) {
      setItems((list) => list.map((x) => (x._id === m._id ? { ...x, read: true } : x)))
      api.put(`/messages/${m._id}/read`).catch(() => {})
    }
  }

  const replied = (thread) => setItems((list) => [thread, ...list.filter((x) => x._id !== thread._id)])

  const unread = items.filter((m) => !m.read).length

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Messages</h1>
          <p>{unread > 0 ? `${unread} unread` : 'Contact form messages and member conversations.'}</p>
        </div>
      </div>

      {error && <div className="alert" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 200 }} />
      ) : items.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No messages yet" text="Messages from the contact page and members will show up here." />
      ) : (
        <div className="msg-list">
          {items.map((m) => (
            <div key={m._id} className={`card msg-card ${m.read ? '' : 'unread'}`}>
              <button className="msg-head" onClick={() => toggle(m)}>
                <span className="msg-dot" />
                <div>
                  <strong>{m.subject}</strong>
                  <small>
                    {m.name} · {when(m.updatedAt)}
                    {m.replies?.length > 0 && ` · ${m.replies.length} ${m.replies.length === 1 ? 'reply' : 'replies'}`}
                  </small>
                </div>
              </button>
              {open === m._id && (
                <div className="msg-body">
                  <Conversation thread={m} viewer="admin" />
                  <p className="msg-meta">
                    <a href={`mailto:${m.email}`} className="link-coral">{m.email}</a>
                    {m.phone && ` · ${m.phone}`}
                    {m.petName && ` · Pet: ${m.petName}`}
                  </p>
                  {m.user ? (
                    <ReplyForm url={`/messages/${m._id}/replies`} onSent={replied} placeholder="Reply to this member..." />
                  ) : (
                    <p className="msg-meta">This sender isn't a Pawsy member, so please reply by email.</p>
                  )}
                  <button className="btn btn-outline btn-sm danger" onClick={() => setDeleting(m)}>Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {deleting && (
        <AdminDeleteDialog
          title="Delete this message?"
          message={`The conversation with ${deleting.name} ("${deleting.subject}") will be permanently removed.`}
          url={`/messages/${deleting._id}`}
          onDeleted={() => { setItems((list) => list.filter((x) => x._id !== deleting._id)); setOpen(null); setDeleting(null) }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
import { useState } from 'react'
import { MessageSquare, Plus } from 'lucide-react'
import api, { getError } from '../../api/axios'
import Conversation from '../../components/Conversation'
import EmptyState from '../../components/EmptyState'
import Modal from '../../components/Modal'
import ReplyForm from '../../components/ReplyForm'
import useAdminList from '../../hooks/useAdminList'

const when = (d) => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function NewMessage({ onClose, onCreated }) {
  const [form, setForm] = useState({ subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = {}
    if (!form.subject.trim()) errs.subject = 'Please enter a subject'
    else if (form.subject.trim().length > 120) errs.subject = 'Subject can be up to 120 characters'
    if (form.message.trim().length < 10) errs.message = 'Please write at least 10 characters'
    if (Object.keys(errs).length) return setErrors(errs)

    setSending(true)
    try {
      const { data } = await api.post('/messages/mine', { subject: form.subject.trim(), message: form.message.trim() })
      onCreated(data.thread)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal title="New Message" onClose={onClose}>
      <form className="form-grid" onSubmit={submit} noValidate>
        {serverError && <div className="alert full">{serverError}</div>}
        <label className="full">Subject
          <input className={`input ${errors.subject ? 'error' : ''}`} name="subject" value={form.subject} onChange={set} />
          {errors.subject && <span className="error-text">{errors.subject}</span>}
        </label>
        <label className="full">Message
          <textarea className={`input ${errors.message ? 'error' : ''}`} rows="5" maxLength="1000" name="message" value={form.message} onChange={set} />
          {errors.message && <span className="error-text">{errors.message}</span>}
        </label>
        <div className="modal-actions full">
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={sending}>{sending ? 'Sending...' : 'Send Message'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Messages() {
  const { items, setItems, loading, error } = useAdminList('/messages/mine', 'threads')
  const [open, setOpen] = useState(null)
  const [composing, setComposing] = useState(false)

  const toggle = (t) => {
    setOpen(open === t._id ? null : t._id)
    if (t.userUnread) {
      setItems((list) => list.map((x) => (x._id === t._id ? { ...x, userUnread: false } : x)))
      api.put(`/messages/mine/${t._id}/seen`).catch(() => {})
    }
  }

  const replied = (thread) => setItems((list) => [thread, ...list.filter((x) => x._id !== thread._id)])

  const created = (thread) => {
    setItems((list) => [thread, ...list])
    setComposing(false)
    setOpen(thread._id)
  }

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Messages</h1>
          <p>Questions for the Pawsy team? Replies show up here.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setComposing(true)}><Plus size={15} /> New Message</button>
      </div>

      {error && <div className="alert" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 200 }} />
      ) : items.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No messages yet" text="Have a question? Send us a message and we'll reply right here.">
          <button className="btn btn-primary" onClick={() => setComposing(true)}>New Message</button>
        </EmptyState>
      ) : (
        <div className="msg-list">
          {items.map((t) => (
            <div key={t._id} className={`card msg-card ${t.userUnread ? 'unread' : ''}`}>
              <button className="msg-head" onClick={() => toggle(t)}>
                <span className="msg-dot" />
                <div>
                  <strong>{t.subject}</strong>
                  <small>
                    {when(t.updatedAt)}
                    {t.replies.length > 0 && ` · ${t.replies.length} ${t.replies.length === 1 ? 'reply' : 'replies'}`}
                    {t.userUnread && ' · New reply'}
                  </small>
                </div>
              </button>
              {open === t._id && (
                <div className="msg-body">
                  <Conversation thread={t} viewer="user" />
                  <ReplyForm url={`/messages/mine/${t._id}/replies`} onSent={replied} placeholder="Write a message..." />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {composing && <NewMessage onClose={() => setComposing(false)} onCreated={created} />}
    </>
  )
}
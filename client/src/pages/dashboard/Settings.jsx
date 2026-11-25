import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { getError } from '../../api/axios'
import Modal from '../../components/Modal'
import { useAuth } from '../../context/AuthContext'

function ChangePassword() {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
    setDone(false)
  }

  const validate = () => {
    const e = {}
    if (!form.current) e.current = 'Please enter your current password'
    if (form.next.length < 8) e.next = 'Password must be at least 8 characters'
    else if (!/[a-z]/.test(form.next)) e.next = 'Password needs a lowercase letter'
    else if (!/[A-Z]/.test(form.next)) e.next = 'Password needs an uppercase letter'
    else if (!/\d/.test(form.next)) e.next = 'Password needs a number'
    if (form.confirm !== form.next) e.confirm = "Passwords don't match"
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) return setErrors(errs)

    setSaving(true)
    try {
      await api.put('/users/password', { currentPassword: form.current, newPassword: form.next })
      setForm({ current: '', next: '', confirm: '' })
      setDone(true)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card form-card">
      <h3>Change password</h3>
      <form className="form-grid" onSubmit={submit} noValidate>
        {serverError && <div className="alert full">{serverError}</div>}
        {done && <div className="alert success full">Password updated 🐾</div>}

        <label className="full">Current password
          <input className={`input ${errors.current ? 'error' : ''}`} type={show ? 'text' : 'password'} name="current" value={form.current} onChange={set} autoComplete="current-password" />
          {errors.current && <span className="error-text">{errors.current}</span>}
        </label>
        <label>New password
          <input className={`input ${errors.next ? 'error' : ''}`} type={show ? 'text' : 'password'} name="next" placeholder="At least 8 characters" value={form.next} onChange={set} autoComplete="new-password" />
          {errors.next && <span className="error-text">{errors.next}</span>}
        </label>
        <label>Confirm new password
          <input className={`input ${errors.confirm ? 'error' : ''}`} type={show ? 'text' : 'password'} name="confirm" value={form.confirm} onChange={set} autoComplete="new-password" />
          {errors.confirm && <span className="error-text">{errors.confirm}</span>}
        </label>

        <label className="check full">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords
        </label>

        <div className="modal-actions full" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Updating...' : 'Update Password'}</button>
        </div>
      </form>
    </div>
  )
}

function DeleteAccount() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const close = () => {
    setOpen(false)
    setPassword('')
    setError('')
  }

  const remove = async () => {
    if (!password) return setError('Please enter your password')
    setBusy(true)
    setError('')
    try {
      await api.delete('/users/me', { data: { password } })
      logout()
      navigate('/', { replace: true })
    } catch (err) {
      setError(getError(err))
      setBusy(false)
    }
  }

  return (
    <div className="card form-card danger-zone">
      <h3>Delete account</h3>
      <p>This permanently deletes your account, pets and favorites. It can't be undone.</p>
      <button className="btn btn-outline btn-sm danger" onClick={() => setOpen(true)}>Delete My Account</button>

      {open && (
        <Modal title="Delete your account?" onClose={close}>
          <p>Enter your password to confirm. Make sure you have no upcoming bookings first.</p>
          <input
            className={`input ${error ? 'error' : ''}`}
            style={{ marginTop: '1rem' }}
            type="password"
            placeholder="Your password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError('') }}
            autoComplete="current-password"
          />
          {error && <div className="alert" style={{ marginTop: '1rem' }}>{error}</div>}
          <div className="modal-actions">
            <button className="btn btn-outline btn-sm" onClick={close}>Keep my account</button>
            <button className="btn btn-primary btn-sm" onClick={remove} disabled={busy}>{busy ? 'Deleting...' : 'Delete Account'}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default function Settings() {
  const { user } = useAuth()

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Settings</h1>
          <p>Manage your password and account.</p>
        </div>
      </div>

      <div className="settings-stack">
        <ChangePassword />
        {user.role !== 'admin' && <DeleteAccount />}
      </div>
    </>
  )
}
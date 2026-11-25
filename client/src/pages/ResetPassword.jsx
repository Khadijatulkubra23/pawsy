import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getError } from '../api/axios'
import './Auth.css'
import { ShieldCheck } from 'lucide-react'

export default function ResetPassword() {
  const { token } = useParams()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
  }

  const validate = () => {
    const e = {}
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
    else if (!/[a-z]/.test(form.password)) e.password = 'Password needs a lowercase letter'
    else if (!/[A-Z]/.test(form.password)) e.password = 'Password needs an uppercase letter'
    else if (!/\d/.test(form.password)) e.password = 'Password needs a number'
    if (form.confirm !== form.password) e.confirm = "Passwords don't match"
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) return setErrors(errs)

    setLoading(true)
    try {
      await api.post('/auth/reset-password', { token, password: form.password })
      setDone(true)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page container">
      <div className="auth-card narrow card">
        {done ? (
          <div className="auth-form auth-center">
            <span className="icon-badge lg float"><ShieldCheck size={44} /></span>
            <h1>Password updated!</h1>
            <p>You're all set. Log in with your new password.</p>
            <Link to="/login" className="btn btn-primary">Go to Login</Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit} noValidate>
            <h1>Set a new password 🐾</h1>
            <p>Choose something strong that you'll remember.</p>

            {serverError && (
              <div className="alert">
                {serverError}{' '}
                <Link to="/forgot-password" style={{ textDecoration: 'underline' }}>Request a new link</Link>
              </div>
            )}

            <label>
              New password
              <div className="pw-wrap">
                <input className={`input ${errors.password ? 'error' : ''}`} type={show ? 'text' : 'password'} name="password" placeholder="At least 8 characters" value={form.password} onChange={handleChange} autoComplete="new-password" />
                <button type="button" className="pw-toggle" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </label>

            <label>
              Confirm new password
              <input className={`input ${errors.confirm ? 'error' : ''}`} type={show ? 'text' : 'password'} name="confirm" placeholder="Repeat your password" value={form.confirm} onChange={handleChange} autoComplete="new-password" />
              {errors.confirm && <span className="error-text">{errors.confirm}</span>}
            </label>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
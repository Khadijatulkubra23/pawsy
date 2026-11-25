import { useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getError } from '../api/axios'
import './Auth.css'
import { MailCheck } from 'lucide-react'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (ev) => {
    ev.preventDefault()
    const value = email.trim()
    if (!value) return setError('Please enter your email')
    if (!/^\S+@\S+\.\S+$/.test(value)) return setError('Please enter a valid email address')

    setLoading(true)
    setError('')
    try {
      await api.post('/auth/forgot-password', { email: value })
      setSent(true)
    } catch (err) {
      setError(getError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page container">
      <div className="auth-card narrow card">
        {sent ? (
          <div className="auth-form auth-center">
            <span className="icon-badge lg float"><MailCheck size={44} /></span>
            <h1>Check your inbox 💌</h1>
            <p>If an account exists for <strong>{email.trim()}</strong>, we've sent a link to reset your password. It expires in 15 minutes.</p>
            <Link to="/login" className="btn btn-primary">Back to Login</Link>
            <button className="btn btn-outline" onClick={() => setSent(false)}>Try another email</button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit} noValidate>
            <h1>Forgot password? 🐾</h1>
            <p>No worries. Enter your email and we'll send you a reset link.</p>

            {error && <div className="alert">{error}</div>}

            <label>
              Email address
              <input
                className={`input ${error ? 'error' : ''}`}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                autoComplete="email"
              />
            </label>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <p className="auth-switch"><Link to="/login" className="link-coral">← Back to Login</Link></p>
          </form>
        )}
      </div>
    </div>
  )
}
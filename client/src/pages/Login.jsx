import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getError } from '../api/axios'
import './Auth.css'
import { Dog } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
  }

  const validate = () => {
    const e = {}
    if (!form.email.trim()) e.email = 'Please enter your email'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email address'
    if (!form.password) e.password = 'Please enter your password'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) return setErrors(e)

    setLoading(true)
    try {
      await login(form.email.trim(), form.password, remember)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page container">
      <div className="auth-card card">
        <aside className="auth-side">
          <span className="icon-badge lg float"><Dog size={44} /></span>
          <span className="hand">Good to see you again!</span>
          <p>Your pet's next favorite day is just a few clicks away.</p>
        </aside>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <h1>Welcome back 🐾</h1>
          <p>Log in to your Pawsy account.</p>

          {serverError && <div className="alert">{serverError}</div>}

          <label>
            Email address
            <input className={`input ${errors.email ? 'error' : ''}`} type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} autoComplete="email" />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </label>

          <label>
            Password
            <div className="pw-wrap">
              <input className={`input ${errors.password ? 'error' : ''}`} type={show ? 'text' : 'password'} name="password" placeholder="Your password" value={form.password} onChange={handleChange} autoComplete="current-password" />
              <button type="button" className="pw-toggle" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </label>

          <div className="auth-row">
            <label className="check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me
            </label>
            <Link to="/forgot-password" className="link-coral">Forgot password?</Link>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p className="auth-switch">New to Pawsy? <Link to="/register" className="link-coral">Create account</Link></p>
        </form>
      </div>
    </div>
  )
}
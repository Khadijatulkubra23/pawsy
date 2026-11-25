import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getError } from '../api/axios'
import './Auth.css'
import { Cat } from 'lucide-react'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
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
    if (!form.name.trim()) e.name = 'Please enter your name'
    if (!form.email.trim()) e.email = 'Please enter your email'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email address'
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
    else if (!/[a-z]/.test(form.password)) e.password = 'Password needs a lowercase letter'
    else if (!/[A-Z]/.test(form.password)) e.password = 'Password needs an uppercase letter'
    else if (!/\d/.test(form.password)) e.password = 'Password needs a number'
    if (form.confirm !== form.password) e.confirm = "Passwords don't match"
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) return setErrors(e)

    setLoading(true)
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      navigate('/', { replace: true })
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
          <span className="icon-badge lg float"><Cat size={44} /></span>
          <span className="hand">Good to have you!</span>
          <p>Join 1,000+ pet parents who trust Pawsy with their furry family.</p>
        </aside>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <h1>Create account 🐾</h1>
          <p>It only takes a minute.</p>

          {serverError && <div className="alert">{serverError}</div>}

          <label>
            Full name
            <input className={`input ${errors.name ? 'error' : ''}`} name="name" placeholder="Your name" value={form.name} onChange={handleChange} autoComplete="name" />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </label>

          <label>
            Email address
            <input className={`input ${errors.email ? 'error' : ''}`} type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} autoComplete="email" />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </label>

          <label>
            Password
            <div className="pw-wrap">
              <input className={`input ${errors.password ? 'error' : ''}`} type={show ? 'text' : 'password'} name="password" placeholder="At least 8 characters" value={form.password} onChange={handleChange} autoComplete="new-password" />
              <button type="button" className="pw-toggle" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </label>

          <label>
            Confirm password
            <input className={`input ${errors.confirm ? 'error' : ''}`} type={show ? 'text' : 'password'} name="confirm" placeholder="Repeat your password" value={form.confirm} onChange={handleChange} autoComplete="new-password" />
            {errors.confirm && <span className="error-text">{errors.confirm}</span>}
          </label>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="auth-switch">Already have an account? <Link to="/login" className="link-coral">Login</Link></p>
        </form>
      </div>
    </div>
  )
}
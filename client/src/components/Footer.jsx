import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'
import api, { getError } from '../api/axios'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import './Footer.css'

const socialIcons = {
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </>
  ),
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  tiktok: <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />,
  x: (
    <>
      <path d="M4 4l11.7 16H20L8.3 4z" />
      <path d="M4 20l6.8-6.8M13.2 10.8L20 4" />
    </>
  ),
}

const socialLabels = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', x: 'X' }

export default function Footer() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const { settings } = useSettings()
  const toast = useToast()

  const socials = Object.keys(socialIcons).filter((k) => settings[k])

  const handleSubscribe = async (e) => {
    e.preventDefault()
    const value = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(value)) return toast.error('Please enter a valid email address')

    setBusy(true)
    try {
      await api.post('/newsletter', { email: value })
      toast.success("You're subscribed! 🐾")
      setEmail('')
    } catch (err) {
      toast.error(getError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="footer-tagline">Better care. Happier tails.</p>
          <p className="footer-desc">Pawsy connects pet parents with trusted, verified providers, because they're family.</p>
        </div>

        <div>
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/about">About</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/reviews">Reviews</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/dashboard/bookings">My Bookings</Link>
          {socials.length > 0 && (
            <>
              <h4 style={{ marginTop: '1.5rem' }}>Follow Us</h4>
              <div className="socials">
                {socials.map((k) => (
                  <a key={k} href={settings[k]} target="_blank" rel="noopener noreferrer" aria-label={socialLabels[k]}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {socialIcons[k]}
                    </svg>
                  </a>
                ))}
              </div>
            </>
          )}
        </div>

        <div>
          <h4>Get the latest pet-care tips 🐾</h4>
          <form className="newsletter" onSubmit={handleSubscribe} noValidate>
            <input
              className="input"
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? '...' : 'Subscribe'}</button>
          </form>
        </div>
      </div>

      <p className="footer-bottom">© 2026 Pawsy. Made with love for pets and their people.</p>
    </footer>
  )
}
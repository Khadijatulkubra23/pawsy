import { useEffect, useState } from 'react'
import { Clock, Mail, MailCheck, MapPin, Phone } from 'lucide-react'
import api, { getError } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import './Pages.css'

const blank = { name: '', email: '', phone: '', petName: '', subject: '', message: '' }

export default function Contact() {
  const { user } = useAuth()
  const { settings } = useSettings()
  const [form, setForm] = useState({ ...blank, name: user?.name || '', email: user?.email || '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email }))
  }, [user])

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Please enter your name'
    if (!form.email.trim()) e.email = 'Please enter your email'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email address'
    if (form.phone.trim() && !/^\+?[0-9\s-]{7,15}$/.test(form.phone.trim())) e.phone = 'Please enter a valid phone number'
    if (!form.subject.trim()) e.subject = 'Please enter a subject'
    if (form.message.trim().length < 10) e.message = 'Please write at least 10 characters'
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) return setErrors(errs)

    setSending(true)
    setServerError('')
    try {
      await api.post('/messages', Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])))
      setSent(true)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSending(false)
    }
  }

  const sendAnother = () => {
    setForm({ ...blank, name: form.name, email: form.email })
    setSent(false)
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="hand">we'd love to hear from you</span>
          <h1>Let's Talk About Your Pet 🐾</h1>
          <p>Questions, ideas or just want to say hi? Send us a message and we'll get back to you.</p>
        </div>
      </section>

      <section className="container section contact-grid" style={{ paddingTop: '1rem' }}>
        <div className="card contact-form">
          {sent ? (
            <div className="sent">
              <span className="icon-badge lg"><MailCheck size={40} /></span>
              <h2>Message sent!</h2>
              <p>Thanks for reaching out. We'll reply as soon as we can.</p>
              {user && <p>You can follow our reply in Dashboard → Messages.</p>}
              <button className="btn btn-outline" onClick={sendAnother}>Send Another</button>
            </div>
          ) : (
            <>
              <h2>Send us a message</h2>
              <p>We usually reply within one business day.</p>
              <form className="form-grid" onSubmit={submit} noValidate>
                {serverError && <div className="alert full">{serverError}</div>}

                <label>Name
                  <input className={`input ${errors.name ? 'error' : ''}`} name="name" value={form.name} onChange={set} autoComplete="name" />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </label>
                <label>Email
                  <input className={`input ${errors.email ? 'error' : ''}`} type="email" name="email" value={form.email} onChange={set} autoComplete="email" />
                  {errors.email && <span className="error-text">{errors.email}</span>}
                </label>
                <label>Phone (optional)
                  <input className={`input ${errors.phone ? 'error' : ''}`} type="tel" name="phone" value={form.phone} onChange={set} autoComplete="tel" />
                  {errors.phone && <span className="error-text">{errors.phone}</span>}
                </label>
                <label>Pet name (optional)
                  <input className="input" name="petName" value={form.petName} onChange={set} />
                </label>
                <label className="full">Subject
                  <input className={`input ${errors.subject ? 'error' : ''}`} name="subject" value={form.subject} onChange={set} />
                  {errors.subject && <span className="error-text">{errors.subject}</span>}
                </label>
                <label className="full">Message
                  <textarea className={`input ${errors.message ? 'error' : ''}`} rows="5" maxLength="1000" name="message" value={form.message} onChange={set} />
                  {errors.message && <span className="error-text">{errors.message}</span>}
                </label>

                <button className="btn btn-primary" type="submit" disabled={sending}>
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </>
          )}
        </div>

        <aside className="contact-info">
          <div className="card info-card">
            <div className="info-row"><span><Mail size={18} /></span><div><strong>Email</strong><p>{settings.contactEmail}</p></div></div>
            <div className="info-row"><span><Phone size={18} /></span><div><strong>Phone</strong><p>{settings.phone}</p></div></div>
            <div className="info-row"><span><MapPin size={18} /></span><div><strong>Location</strong><p>{settings.location}</p></div></div>
            <div className="info-row"><span><Clock size={18} /></span><div><strong>Opening Hours</strong><p>{settings.weekdayHours}<br />{settings.sundayHours}</p></div></div>
          </div>
          <div className="map">
            <iframe
              title="Pawsy location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(settings.location)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </aside>
      </section>
    </>
  )
}
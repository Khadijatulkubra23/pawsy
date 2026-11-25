import { useState } from 'react'
import api, { getError } from '../../api/axios'
import { useSettings } from '../../context/SettingsContext'

const fields = ['contactEmail', 'phone', 'location', 'weekdayHours', 'sundayHours', 'instagram', 'facebook', 'tiktok', 'x']
const urlOk = (v) => !v.trim() || /^https?:\/\/\S+\.\S+/.test(v.trim())

function SettingsForm() {
  const { settings, setSettings } = useSettings()
  const [form, setForm] = useState(() => Object.fromEntries(fields.map((f) => [f, settings[f] ?? ''])))
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
    setSaved(false)
  }

  const validate = () => {
    const e = {}
    if (!form.contactEmail.trim()) e.contactEmail = 'Please enter an email'
    else if (!/^\S+@\S+\.\S+$/.test(form.contactEmail.trim())) e.contactEmail = 'Please enter a valid email address'
    if (!/^\+?[0-9\s-]{7,15}$/.test(form.phone.trim())) e.phone = 'Please enter a valid phone number'
    if (!form.location.trim()) e.location = 'Please enter a location'
    else if (form.location.trim().length > 120) e.location = 'Keep it under 120 characters'
    if (!form.weekdayHours.trim()) e.weekdayHours = 'Please enter the weekday hours'
    if (!form.sundayHours.trim()) e.sundayHours = 'Please enter the Sunday hours'
    ;['instagram', 'facebook', 'tiktok', 'x'].forEach((f) => {
      if (!urlOk(form[f])) e[f] = 'Enter a full link starting with https://'
    })
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) return setErrors(errs)

    setSaving(true)
    setServerError('')
    try {
      const payload = Object.fromEntries(fields.map((f) => [f, form[f].trim()]))
      const { data } = await api.put('/settings', payload)
      setSettings((prev) => ({ ...prev, ...data.settings }))
      setSaved(true)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  const input = (name, label, props = {}) => (
    <label className={props.full ? 'full' : ''}>
      {label}
      <input className={`input ${errors[name] ? 'error' : ''}`} name={name} value={form[name]} onChange={set} {...props.input} />
      {errors[name] && <span className="error-text">{errors[name]}</span>}
    </label>
  )

  return (
    <form className="card form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        {serverError && <div className="alert full">{serverError}</div>}
        {saved && <div className="alert success full">Settings saved. The Contact page and footer are updated 🐾</div>}

        <h3 className="full">Contact details</h3>
        {input('contactEmail', 'Email', { input: { type: 'email' } })}
        {input('phone', 'Phone', { input: { type: 'tel' } })}
        {input('location', 'Location (also used for the map)', { full: true })}

        <h3 className="full">Opening hours</h3>
        {input('weekdayHours', 'Weekdays')}
        {input('sundayHours', 'Sunday')}

        <h3 className="full">Social links</h3>
        <p className="full field-hint">Leave a link empty to hide that icon in the footer.</p>
        {input('instagram', 'Instagram', { input: { placeholder: 'https://instagram.com/yourpage' } })}
        {input('facebook', 'Facebook', { input: { placeholder: 'https://facebook.com/yourpage' } })}
        {input('tiktok', 'TikTok', { input: { placeholder: 'https://tiktok.com/@yourpage' } })}
        {input('x', 'X', { input: { placeholder: 'https://x.com/yourpage' } })}

        <div className="modal-actions full" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
        </div>
      </div>
    </form>
  )
}

export default function AdminSettings() {
  const { loaded } = useSettings()

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Settings</h1>
          <p>Details shown to visitors on the Contact page and in the footer.</p>
        </div>
      </div>

      {loaded ? <SettingsForm /> : <div className="skeleton" style={{ height: 400 }} />}
    </>
  )
}
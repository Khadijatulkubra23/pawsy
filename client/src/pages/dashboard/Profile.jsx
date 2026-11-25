import { useRef, useState } from 'react'
import { Camera, Trash2 } from 'lucide-react'
import api, { getError } from '../../api/axios'
import Avatar from '../../components/Avatar'
import { useAuth } from '../../context/AuthContext'
import { resizeToDataUrl } from '../../utils/image'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const fileRef = useRef(null)
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState('')

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setServerError('')
    setSaved(false)
  }

  const changePhoto = async (getAvatar) => {
    setPhotoBusy(true)
    setPhotoError('')
    try {
      const avatar = await getAvatar()
      const { data } = await api.put('/users/avatar', { avatar })
      updateUser(data.user)
    } catch (err) {
      setPhotoError(err.response ? getError(err) : err.message)
    } finally {
      setPhotoBusy(false)
    }
  }

  const onFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) changePhoto(() => resizeToDataUrl(file))
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please enter your name'
    else if (form.name.trim().length > 60) errs.name = 'Name can be up to 60 characters'
    if (form.phone.trim() && !/^\+?[0-9\s-]{7,15}$/.test(form.phone.trim())) errs.phone = 'Please enter a valid phone number'
    if (Object.keys(errs).length) return setErrors(errs)

    setSaving(true)
    setServerError('')
    try {
      const { data } = await api.put('/users/profile', { name: form.name.trim(), phone: form.phone.trim() })
      updateUser(data.user)
      setSaved(true)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Profile</h1>
          <p>Keep your details up to date.</p>
        </div>
      </div>

      <div className="card form-card">
        <div className="profile-top">
          <Avatar src={user.avatar} size={88} />
          <div className="profile-info">
            <h3>{user.name}</h3>
            <small>{user.email}</small>
            <div className="photo-actions">
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onFile} />
              <button type="button" className="btn btn-outline btn-sm" disabled={photoBusy} onClick={() => fileRef.current?.click()}>
                <Camera size={15} /> {photoBusy ? 'Saving...' : user.avatar ? 'Change photo' : 'Upload photo'}
              </button>
              {user.avatar && (
                <button type="button" className="btn btn-outline btn-sm danger" disabled={photoBusy} onClick={() => changePhoto(async () => '')}>
                  <Trash2 size={15} /> Remove
                </button>
              )}
            </div>
            {photoError && <span className="error-text">{photoError}</span>}
          </div>
        </div>

        <form className="form-grid" onSubmit={submit} noValidate>
          {serverError && <div className="alert full">{serverError}</div>}
          {saved && <div className="alert success full">Profile updated 🐾</div>}

          <label>Full name
            <input className={`input ${errors.name ? 'error' : ''}`} name="name" value={form.name} onChange={set} autoComplete="name" />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </label>
          <label>Phone
            <input className={`input ${errors.phone ? 'error' : ''}`} type="tel" name="phone" placeholder="+92 300 1234567" value={form.phone} onChange={set} autoComplete="tel" />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </label>
          <label className="full">Email address
            <input className="input" value={user.email} disabled />
            <small className="field-hint">Your email can't be changed right now.</small>
          </label>

          <div className="modal-actions full" style={{ marginTop: 0 }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </>
  )
}
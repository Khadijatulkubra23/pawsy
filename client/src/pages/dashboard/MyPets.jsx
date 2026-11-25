import { useEffect, useRef, useState } from 'react'
import { Camera, PawPrint, Scale, ShieldAlert, Stethoscope, StickyNote, Trash2 } from 'lucide-react'
import api, { getError } from '../../api/axios'
import Avatar from '../../components/Avatar'
import PetIcon from '../../components/PetIcon'
import EmptyState from '../../components/EmptyState'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useToast } from '../../context/ToastContext'
import { resizeToDataUrl } from '../../utils/image'

const types = ['dog', 'cat', 'bird', 'rabbit', 'other']
const blank = { name: '', type: 'dog', breed: '', age: '', gender: 'unknown', weight: '', photo: '', allergies: '', medicalNotes: '', specialInstructions: '' }

const toForm = (p) => ({
  ...blank,
  ...Object.fromEntries(Object.keys(blank).map((k) => [k, p[k] ?? blank[k]])),
})

function PetForm({ pet, onClose, onSaved }) {
  const fileRef = useRef(null)
  const [form, setForm] = useState(pet ? toForm(pet) : blank)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhotoError('')
    try {
      const photo = await resizeToDataUrl(file)
      setForm((f) => ({ ...f, photo }))
    } catch (err) {
      setPhotoError(err.message)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = "Please enter your pet's name"
    if (form.age !== '' && (form.age < 0 || form.age > 40)) errs.age = 'Please enter a realistic age'
    if (form.weight !== '' && (form.weight < 0 || form.weight > 150)) errs.weight = 'Please enter a realistic weight'
    if (Object.keys(errs).length) return setErrors(errs)

    const payload = {
      ...form,
      name: form.name.trim(),
      age: form.age === '' ? null : Number(form.age),
      weight: form.weight === '' ? null : Number(form.weight),
    }

    setSaving(true)
    setServerError('')
    try {
      const { data } = pet ? await api.put(`/pets/${pet._id}`, payload) : await api.post('/pets', payload)
      onSaved(data.pet)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={pet ? `Edit ${pet.name}` : 'Add a Pet'} onClose={onClose}>
      <form className="form-grid" onSubmit={submit} noValidate>
        {serverError && <div className="alert full">{serverError}</div>}

        <div className="full photo-row">
          <Avatar src={form.photo} size={72} fallback={<PetIcon type={form.type} size={34} />} />
          <div className="photo-actions">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onFile} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
              <Camera size={15} /> {form.photo ? 'Change photo' : 'Add photo'}
            </button>
            {form.photo && (
              <button type="button" className="btn btn-outline btn-sm danger" onClick={() => setForm({ ...form, photo: '' })}>
                <Trash2 size={15} /> Remove
              </button>
            )}
          </div>
          {photoError && <span className="error-text">{photoError}</span>}
        </div>

        <label>Pet name
          <input className={`input ${errors.name ? 'error' : ''}`} name="name" value={form.name} onChange={set} />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </label>
        <label>Type
          <select className="input" name="type" value={form.type} onChange={set}>
            {types.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </label>
        <label>Breed
          <input className="input" name="breed" value={form.breed} onChange={set} />
        </label>
        <label>Gender
          <select className="input" name="gender" value={form.gender} onChange={set}>
            <option value="unknown">Not specified</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </label>
        <label>Age (years)
          <input className={`input ${errors.age ? 'error' : ''}`} type="number" step="0.5" min="0" name="age" value={form.age} onChange={set} />
          {errors.age && <span className="error-text">{errors.age}</span>}
        </label>
        <label>Weight (kg)
          <input className={`input ${errors.weight ? 'error' : ''}`} type="number" step="0.1" min="0" name="weight" value={form.weight} onChange={set} />
          {errors.weight && <span className="error-text">{errors.weight}</span>}
        </label>
        <label className="full">Allergies
          <input className="input" name="allergies" maxLength="300" value={form.allergies} onChange={set} />
        </label>
        <label className="full">Medical notes
          <textarea className="input" rows="2" name="medicalNotes" maxLength="500" value={form.medicalNotes} onChange={set} />
        </label>
        <label className="full">Special instructions
          <textarea className="input" rows="2" name="specialInstructions" maxLength="500" value={form.specialInstructions} onChange={set} />
        </label>

        <div className="modal-actions full">
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save Pet'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function MyPets() {
  const toast = useToast()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    api.get('/pets')
      .then(({ data }) => setPets(data.pets))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [])

  const saved = (pet) => {
    const isNew = !pets.some((p) => p._id === pet._id)
    setPets((list) => (list.some((p) => p._id === pet._id) ? list.map((p) => (p._id === pet._id ? pet : p)) : [pet, ...list]))
    setEditing(null)
    toast.success(isNew ? `${pet.name} was added 🐾` : `${pet.name} was updated`)
  }

  const remove = async () => {
    setBusy(true)
    setDeleteError('')
    try {
      await api.delete(`/pets/${deleting._id}`)
      setPets((list) => list.filter((p) => p._id !== deleting._id))
      setDeleting(null)
      toast.success('Pet deleted')
    } catch (err) {
      setDeleteError(getError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>My Pets</h1>
          <p>Keep your pets' details handy for every booking.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setEditing({})}>+ Add a Pet</button>
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="pet-grid"><div className="skeleton" style={{ height: 200 }} /><div className="skeleton" style={{ height: 200 }} /></div>
      ) : pets.length === 0 ? (
        <EmptyState icon={PawPrint} title="Your pet deserves their own profile!" text="Add your pet to book services in just a few clicks.">
          <button className="btn btn-primary" onClick={() => setEditing({})}>Add a Pet</button>
        </EmptyState>
      ) : (
        <div className="pet-grid">
          {pets.map((p) => (
            <div key={p._id} className="card pet-card">
              <div className="pet-top">
                <Avatar src={p.photo} size={60} fallback={<PetIcon type={p.type} size={30} />} />
                <div>
                  <h3>{p.name}</h3>
                  <small>
                    {p.type}{p.breed ? ` · ${p.breed}` : ''}{p.age != null ? ` · ${p.age} yr${p.age === 1 ? '' : 's'}` : ''}
                  </small>
                </div>
              </div>
              {p.weight != null && <p className="pet-line"><Scale size={15} /> {p.weight} kg</p>}
              {p.allergies && <p className="pet-line"><ShieldAlert size={15} /> {p.allergies}</p>}
              {p.medicalNotes && <p className="pet-line"><Stethoscope size={15} /> {p.medicalNotes}</p>}
              {p.specialInstructions && <p className="pet-line"><StickyNote size={15} /> {p.specialInstructions}</p>}
              <div className="pet-actions">
                <button className="btn btn-outline btn-sm" onClick={() => setEditing(p)}>Edit</button>
                <button className="btn btn-outline btn-sm danger" onClick={() => { setDeleteError(''); setDeleting(p) }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && <PetForm pet={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={saved} />}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message={`This will remove ${deleting.name}'s profile. This can't be undone.`}
          confirmLabel="Delete Pet"
          busy={busy}
          error={deleteError}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
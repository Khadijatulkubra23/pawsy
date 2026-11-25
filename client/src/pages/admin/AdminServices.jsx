import { useState } from 'react'
import { Scissors } from 'lucide-react'
import api, { getError } from '../../api/axios'
import Modal from '../../components/Modal'
import AdminDeleteDialog from '../../components/AdminDeleteDialog'
import EmptyState from '../../components/EmptyState'
import useAdminList from '../../hooks/useAdminList'
import { upsert } from '../../utils/list'
import { CATEGORIES } from '../../utils/constants'

const SLOT_RE = /^(0[1-9]|1[0-2]):[0-5]\d (AM|PM)$/
const blank = {
  name: '', category: 'grooming', provider: '', shortDescription: '', description: '', price: '',
  location: 'Lahore, PK', images: '', isActive: true, packages: [],
  timeSlots: '09:00 AM, 10:00 AM, 11:00 AM, 02:00 PM, 03:00 PM, 04:00 PM',
}

const splitList = (s, sep) => s.split(sep).map((x) => x.trim()).filter(Boolean)
const badPrice = (v) => v === '' || Number.isNaN(Number(v)) || Number(v) < 0

const toForm = (s) => ({
  name: s.name,
  category: s.category,
  provider: s.provider?._id || s.provider || '',
  shortDescription: s.shortDescription || '',
  description: s.description || '',
  price: s.price,
  location: s.location || '',
  images: (s.images || []).join('\n'),
  timeSlots: (s.timeSlots || []).join(', '),
  isActive: s.isActive,
  packages: (s.packages || []).map((p) => ({ name: p.name, price: p.price, features: (p.features || []).join(', ') })),
})

function ServiceForm({ service, providers, onClose, onSaved }) {
  const [form, setForm] = useState(service ? toForm(service) : { ...blank, provider: providers[0]?._id || '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    setErrors({ ...errors, [name]: '' })
  }

  const setPkg = (i, field, value) => {
    setForm({ ...form, packages: form.packages.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)) })
    setErrors({ ...errors, packages: '' })
  }

  const validate = () => {
    const e = {}
    const slots = splitList(form.timeSlots, ',')
    if (!form.name.trim()) e.name = 'Please enter a service name'
    if (!form.provider) e.provider = 'Please choose a provider'
    if (badPrice(form.price)) e.price = 'Enter a valid price'
    if (form.shortDescription.length > 120) e.shortDescription = 'Keep it under 120 characters'
    if (!slots.length) e.timeSlots = 'Add at least one time slot'
    else if (!slots.every((t) => SLOT_RE.test(t))) e.timeSlots = 'Use the format 09:00 AM, separated by commas'
    if (form.packages.some((p) => !p.name.trim() || badPrice(p.price))) e.packages = 'Every package needs a name and a valid price'
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) return setErrors(errs)

    const payload = {
      name: form.name.trim(),
      category: form.category,
      provider: form.provider,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      location: form.location.trim() || 'Lahore, PK',
      images: splitList(form.images, '\n'),
      timeSlots: splitList(form.timeSlots, ','),
      isActive: form.isActive,
      packages: form.packages.map((p) => ({ name: p.name.trim(), price: Number(p.price), features: splitList(p.features, ',') })),
    }

    setSaving(true)
    setServerError('')
    try {
      const { data } = service ? await api.put(`/admin/services/${service._id}`, payload) : await api.post('/admin/services', payload)
      onSaved(data.service)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={service ? `Edit ${service.name}` : 'Add a Service'} onClose={onClose} wide>
      <form className="form-grid" onSubmit={submit} noValidate>
        {serverError && <div className="alert full">{serverError}</div>}

        <label>Service name
          <input className={`input ${errors.name ? 'error' : ''}`} name="name" value={form.name} onChange={set} />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </label>
        <label>Category
          <select className="input" name="category" value={form.category} onChange={set}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </label>
        <label>Provider
          <select className={`input ${errors.provider ? 'error' : ''}`} name="provider" value={form.provider} onChange={set}>
            <option value="">Choose a provider</option>
            {providers.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          {errors.provider && <span className="error-text">{errors.provider}</span>}
        </label>
        <label>Starting price ($)
          <input className={`input ${errors.price ? 'error' : ''}`} type="number" min="0" step="0.5" name="price" value={form.price} onChange={set} />
          {errors.price && <span className="error-text">{errors.price}</span>}
        </label>
        <label className="full">Short description
          <input className={`input ${errors.shortDescription ? 'error' : ''}`} name="shortDescription" value={form.shortDescription} onChange={set} />
          {errors.shortDescription && <span className="error-text">{errors.shortDescription}</span>}
        </label>
        <label className="full">Full description
          <textarea className="input" rows="3" name="description" value={form.description} onChange={set} />
        </label>
        <label>Location
          <input className="input" name="location" value={form.location} onChange={set} />
        </label>
        <label>Time slots (comma separated)
          <input className={`input ${errors.timeSlots ? 'error' : ''}`} name="timeSlots" value={form.timeSlots} onChange={set} />
          {errors.timeSlots && <span className="error-text">{errors.timeSlots}</span>}
        </label>
        <label className="full">Image paths (one per line, e.g. /images/grooming-1.jpg)
          <textarea className="input" rows="3" name="images" value={form.images} onChange={set} />
        </label>

        <div className="full">
          <strong className="field-title">Packages</strong>
          {form.packages.map((p, i) => (
            <div key={i} className="pkg-row">
              <input className="input" placeholder="Name" value={p.name} onChange={(e) => setPkg(i, 'name', e.target.value)} />
              <input className="input" type="number" min="0" step="0.5" placeholder="Price" value={p.price} onChange={(e) => setPkg(i, 'price', e.target.value)} />
              <input className="input" placeholder="Features, comma separated" value={p.features} onChange={(e) => setPkg(i, 'features', e.target.value)} />
              <button type="button" className="icon-btn" aria-label="Remove package" onClick={() => setForm({ ...form, packages: form.packages.filter((_, idx) => idx !== i) })}>✕</button>
            </div>
          ))}
          {errors.packages && <span className="error-text">{errors.packages}</span>}
          <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: '0.6rem' }} onClick={() => setForm({ ...form, packages: [...form.packages, { name: '', price: '', features: '' }] })}>
            + Add package
          </button>
        </div>

        <label className="check full">
          <input type="checkbox" name="isActive" checked={form.isActive} onChange={set} /> Visible on the site (untick to hide it)
        </label>

        <div className="modal-actions full">
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save Service'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminServices() {
  const services = useAdminList('/admin/services', 'services')
  const providers = useAdminList('/admin/providers', 'providers')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const loading = services.loading || providers.loading
  const error = services.error || providers.error

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Services</h1>
          <p>Add, edit, hide or remove services.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setEditing({})} disabled={loading || providers.items.length === 0}>+ Add Service</button>
      </div>

      {error && <div className="alert" style={{ marginBottom: '1rem' }}>{error}</div>}
      {!loading && providers.items.length === 0 && <p style={{ marginBottom: '1rem' }}>Add a provider first, since every service needs one.</p>}

      {loading ? (
        <div className="skeleton" style={{ height: 240 }} />
      ) : services.items.length === 0 ? (
        <EmptyState icon={Scissors} title="No services yet" text="Add your first service to get started." />
      ) : (
        <div className="card table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Service</th><th>Provider</th><th>From</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {services.items.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}<small>{s.category}</small></td>
                  <td>{s.provider?.name || '—'}</td>
                  <td><strong>${s.price}</strong></td>
                  <td>⭐ {s.rating} <small>{s.numReviews} reviews</small></td>
                  <td><span className={`status ${s.isActive ? 'confirmed' : 'cancelled'}`}>{s.isActive ? 'Active' : 'Hidden'}</span></td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => setEditing(s)}>Edit</button>
                      <button className="btn btn-outline btn-sm danger" onClick={() => setDeleting(s)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <ServiceForm
          service={editing._id ? editing : null}
          providers={providers.items}
          onClose={() => setEditing(null)}
          onSaved={(s) => { services.setItems((list) => upsert(list, s)); setEditing(null) }}
        />
      )}

      {deleting && (
        <AdminDeleteDialog
          title={`Delete ${deleting.name}?`}
          message="This permanently removes the service and takes it out of everyone's favorites. Past bookings are kept. Prefer to keep it? Hide it instead."
          url={`/admin/services/${deleting._id}`}
          onDeleted={() => { services.setItems((list) => list.filter((x) => x._id !== deleting._id)); setDeleting(null) }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
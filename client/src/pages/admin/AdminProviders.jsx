import { useState } from 'react'
import { Store } from 'lucide-react'
import api, { getError } from '../../api/axios'
import Modal from '../../components/Modal'
import AdminDeleteDialog from '../../components/AdminDeleteDialog'
import EmptyState from '../../components/EmptyState'
import useAdminList from '../../hooks/useAdminList'
import { upsert } from '../../utils/list'
import { CATEGORIES } from '../../utils/constants'

const blank = { name: '', tagline: '', description: '', avatar: '', location: 'Lahore, PK', startingPrice: '', categories: [], verified: true, availableToday: true }

const toForm = (p) => ({
  name: p.name,
  tagline: p.tagline || '',
  description: p.description || '',
  avatar: p.avatar || '',
  location: p.location || '',
  startingPrice: p.startingPrice ?? '',
  categories: p.categories || [],
  verified: p.verified,
  availableToday: p.availableToday,
})

function ProviderForm({ provider, onClose, onSaved }) {
  const [form, setForm] = useState(provider ? toForm(provider) : blank)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    setErrors({ ...errors, [name]: '' })
  }

  const toggleCat = (c) => {
    const has = form.categories.includes(c)
    setForm({ ...form, categories: has ? form.categories.filter((x) => x !== c) : [...form.categories, c] })
    setErrors({ ...errors, categories: '' })
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please enter a provider name'
    if (!form.categories.length) errs.categories = 'Choose at least one category'
    if (form.startingPrice !== '' && (Number.isNaN(Number(form.startingPrice)) || Number(form.startingPrice) < 0)) errs.startingPrice = 'Enter a valid price'
    if (Object.keys(errs).length) return setErrors(errs)

    const payload = {
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      avatar: form.avatar.trim(),
      location: form.location.trim() || 'Lahore, PK',
      startingPrice: form.startingPrice === '' ? 0 : Number(form.startingPrice),
      categories: form.categories,
      verified: form.verified,
      availableToday: form.availableToday,
    }

    setSaving(true)
    setServerError('')
    try {
      const { data } = provider ? await api.put(`/admin/providers/${provider._id}`, payload) : await api.post('/admin/providers', payload)
      onSaved(data.provider)
    } catch (err) {
      setServerError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={provider ? `Edit ${provider.name}` : 'Add a Provider'} onClose={onClose} wide>
      <form className="form-grid" onSubmit={submit} noValidate>
        {serverError && <div className="alert full">{serverError}</div>}

        <label>Provider name
          <input className={`input ${errors.name ? 'error' : ''}`} name="name" value={form.name} onChange={set} />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </label>
        <label>Tagline
          <input className="input" name="tagline" placeholder="Grooming · Bathing · Nail Care" value={form.tagline} onChange={set} />
        </label>
        <label>Location
          <input className="input" name="location" value={form.location} onChange={set} />
        </label>
        <label>Starting price ($)
          <input className={`input ${errors.startingPrice ? 'error' : ''}`} type="number" min="0" step="0.5" name="startingPrice" value={form.startingPrice} onChange={set} />
          {errors.startingPrice && <span className="error-text">{errors.startingPrice}</span>}
        </label>
        <label className="full">Photo path (e.g. /images/provider-milo.jpg)
          <input className="input" name="avatar" value={form.avatar} onChange={set} />
        </label>
        <label className="full">Description
          <textarea className="input" rows="3" name="description" value={form.description} onChange={set} />
        </label>

        <div className="full">
          <strong className="field-title">Categories</strong>
          <div className="cat-pills">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" className={`pill ${form.categories.includes(c) ? 'active' : ''}`} onClick={() => toggleCat(c)}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
          {errors.categories && <span className="error-text">{errors.categories}</span>}
        </div>

        <label className="check"><input type="checkbox" name="verified" checked={form.verified} onChange={set} /> Verified</label>
        <label className="check"><input type="checkbox" name="availableToday" checked={form.availableToday} onChange={set} /> Available today</label>

        <div className="modal-actions full">
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save Provider'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminProviders() {
  const { items, setItems, loading, error } = useAdminList('/admin/providers', 'providers')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Providers</h1>
          <p>The businesses and people who care for pets on Pawsy.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setEditing({})}>+ Add Provider</button>
      </div>

      {error && <div className="alert" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 240 }} />
      ) : items.length === 0 ? (
        <EmptyState icon={Store} title="No providers yet" text="Add your first provider to get started." />
      ) : (
        <div className="card table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Provider</th><th>Categories</th><th>Location</th><th>From</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}<small>{p.tagline}</small></td>
                  <td style={{ textTransform: 'capitalize' }}>{p.categories.join(', ')}</td>
                  <td>{p.location}</td>
                  <td><strong>${p.startingPrice}</strong></td>
                  <td>⭐ {p.rating} <small>{p.numReviews} reviews</small></td>
                  <td><span className={`status ${p.verified ? 'confirmed' : 'pending'}`}>{p.verified ? 'Verified' : 'Unverified'}</span></td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => setEditing(p)}>Edit</button>
                      <button className="btn btn-outline btn-sm danger" onClick={() => setDeleting(p)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <ProviderForm
          provider={editing._id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={(p) => { setItems((list) => upsert(list, p)); setEditing(null) }}
        />
      )}

      {deleting && (
        <AdminDeleteDialog
          title={`Delete ${deleting.name}?`}
          message="This permanently removes the provider. Providers that still have services can't be deleted."
          url={`/admin/providers/${deleting._id}`}
          onDeleted={() => { setItems((list) => list.filter((x) => x._id !== deleting._id)); setDeleting(null) }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
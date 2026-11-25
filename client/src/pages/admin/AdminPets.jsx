import { useState } from 'react'
import { PawPrint } from 'lucide-react'
import AdminDeleteDialog from '../../components/AdminDeleteDialog'
import EmptyState from '../../components/EmptyState'
import PetIcon from '../../components/PetIcon'
import useAdminList from '../../hooks/useAdminList'

const types = ['all', 'dog', 'cat', 'bird', 'rabbit', 'other']
const when = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function AdminPets() {
  const { items, setItems, loading, error } = useAdminList('/admin/pets', 'pets')
  const [type, setType] = useState('all')
  const [query, setQuery] = useState('')
  const [deleting, setDeleting] = useState(null)

  const q = query.trim().toLowerCase()
  const list = items.filter((p) => {
    if (type !== 'all' && p.type !== type) return false
    if (!q) return true
    return [p.name, p.breed, p.owner?.name, p.owner?.email].some((v) => v?.toLowerCase().includes(q))
  })

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Pets</h1>
          <p>Every pet registered on Pawsy.</p>
        </div>
        <input className="input search-input" type="search" placeholder="Search pet, breed or owner..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="tabs">
        {types.map((t) => (
          <button key={t} className={type === t ? 'active' : ''} onClick={() => setType(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
            <span>{t === 'all' ? items.length : items.filter((p) => p.type === t).length}</span>
          </button>
        ))}
      </div>

      {error && <div className="alert" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 240 }} />
      ) : list.length === 0 ? (
        <EmptyState icon={PawPrint} title="No pets found" text="Try a different filter or search." />
      ) : (
        <div className="card table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Pet</th><th>Type</th><th>Age</th><th>Weight</th><th>Owner</th><th>Added</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td>
                    <span className="pet-cell">
                      <span className="pet-cell-icon"><PetIcon type={p.type} size={18} /></span>
                      <span>{p.name}<small>{p.breed}</small></span>
                    </span>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{p.type}</td>
                  <td>{p.age != null ? `${p.age} yr${p.age === 1 ? '' : 's'}` : '—'}</td>
                  <td>{p.weight != null ? `${p.weight} kg` : '—'}</td>
                  <td>{p.owner?.name || '—'}<small>{p.owner?.email}</small></td>
                  <td>{when(p.createdAt)}</td>
                  <td><button className="btn btn-outline btn-sm danger" onClick={() => setDeleting(p)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleting && (
        <AdminDeleteDialog
          title={`Delete ${deleting.name}?`}
          message={`This permanently removes ${deleting.name}'s profile from ${deleting.owner?.name || "the owner"}'s account. Pets with upcoming bookings can't be deleted.`}
          url={`/admin/pets/${deleting._id}`}
          onDeleted={() => { setItems((list) => list.filter((x) => x._id !== deleting._id)); setDeleting(null) }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
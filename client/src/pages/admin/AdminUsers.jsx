import { useState } from 'react'
import { Users } from 'lucide-react'
import api, { getError } from '../../api/axios'
import ConfirmDialog from '../../components/ConfirmDialog'
import AdminDeleteDialog from '../../components/AdminDeleteDialog'
import EmptyState from '../../components/EmptyState'
import useAdminList from '../../hooks/useAdminList'
import { useAuth } from '../../context/AuthContext'
import { upsert } from '../../utils/list'

const roles = ['user', 'provider', 'admin']
const joined = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function AdminUsers() {
  const { user: me } = useAuth()
  const { items, setItems, loading, error: loadError } = useAdminList('/admin/users', 'users')
  const [query, setQuery] = useState('')
  const [savingId, setSavingId] = useState('')
  const [error, setError] = useState('')
  const [promote, setPromote] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const saveRole = async (u, role) => {
    setSavingId(u._id)
    setError('')
    try {
      const { data } = await api.put(`/admin/users/${u._id}`, { role })
      setItems((list) => upsert(list, data.user))
      return true
    } catch (err) {
      setError(getError(err))
      return false
    } finally {
      setSavingId('')
    }
  }

  const onRole = (u, role) => {
    if (role === 'admin') {
      setError('')
      setPromote({ user: u, role })
    } else {
      saveRole(u, role)
    }
  }

  const confirmPromote = async () => {
    if (await saveRole(promote.user, promote.role)) setPromote(null)
  }

  const q = query.trim().toLowerCase()
  const list = q ? items.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) : items

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Users</h1>
          <p>Everyone with a Pawsy account.</p>
        </div>
        <input className="input search-input" type="search" placeholder="Search name or email..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {(loadError || error) && <div className="alert" style={{ marginBottom: '1rem' }}>{loadError || error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 240 }} />
      ) : list.length === 0 ? (
        <EmptyState icon={Users} title="No users found" text="Try a different search." />
      ) : (
        <div className="card table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Joined</th><th>Role</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const isMe = u._id === me._id
                return (
                  <tr key={u._id}>
                    <td>{u.name}{isMe && <small>You</small>}</td>
                    <td>{u.email}</td>
                    <td>{joined(u.createdAt)}</td>
                    <td>
                      <select className="input table-select" value={u.role} disabled={isMe || savingId === u._id} onChange={(e) => onRole(u, e.target.value)}>
                        {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td>
                      <button className="btn btn-outline btn-sm danger" disabled={isMe} onClick={() => setDeleting(u)}>Delete</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {promote && (
        <ConfirmDialog
          title="Make this user an admin?"
          message={`${promote.user.name} (${promote.user.email}) will get full access to the admin dashboard.`}
          confirmLabel="Make Admin"
          cancelLabel="Cancel"
          busy={savingId === promote.user._id}
          error={error}
          onConfirm={confirmPromote}
          onClose={() => setPromote(null)}
        />
      )}

      {deleting && (
        <AdminDeleteDialog
          title={`Delete ${deleting.name}?`}
          message="This permanently deletes their account, pets and favorites. Their booking history and reviews are kept."
          url={`/admin/users/${deleting._id}`}
          onDeleted={() => { setItems((list) => list.filter((x) => x._id !== deleting._id)); setDeleting(null) }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
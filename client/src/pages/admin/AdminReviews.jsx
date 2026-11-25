import { useState } from 'react'
import { Star } from 'lucide-react'
import AdminDeleteDialog from '../../components/AdminDeleteDialog'
import EmptyState from '../../components/EmptyState'
import useAdminList from '../../hooks/useAdminList'

const when = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function AdminReviews() {
  const { items, setItems, loading, error } = useAdminList('/admin/reviews', 'reviews')
  const [deleting, setDeleting] = useState(null)

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Reviews</h1>
          <p>Remove anything that doesn't belong.</p>
        </div>
      </div>

      {error && <div className="alert" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 240 }} />
      ) : items.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" text="Reviews show up here once customers post them." />
      ) : (
        <div className="card table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Reviewer</th><th>Service</th><th>Rating</th><th>Review</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r._id}>
                  <td>{r.name}<small>{r.petName ? `${r.petName}'s parent` : r.user?.email}</small></td>
                  <td>{r.service?.name || '—'}</td>
                  <td>
                    <span className="review-stars star-row">
                      {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                    </span>
                  </td>
                  <td className="review-cell">{r.comment}</td>
                  <td>{when(r.createdAt)}</td>
                  <td><button className="btn btn-outline btn-sm danger" onClick={() => setDeleting(r)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleting && (
        <AdminDeleteDialog
          title="Delete this review?"
          message={`${deleting.name}'s ${deleting.rating}-star review will be removed, and the service's star rating will be updated.`}
          url={`/admin/reviews/${deleting._id}`}
          onDeleted={() => { setItems((list) => list.filter((x) => x._id !== deleting._id)); setDeleting(null) }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import api, { getError } from '../../api/axios'
import ConfirmDialog from '../../components/ConfirmDialog'
import EmptyState from '../../components/EmptyState'
import { prettyDate } from '../../utils/dates'

const statuses = ['pending', 'confirmed', 'completed', 'cancelled']
const payments = ['unpaid', 'paid', 'refunded']

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [savingId, setSavingId] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)

  useEffect(() => {
    api.get('/bookings')
      .then(({ data }) => setBookings(data.bookings))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [])

  const update = async (booking, patch) => {
    setSavingId(booking._id)
    setError('')
    try {
      const { data } = await api.put(`/bookings/${booking._id}`, patch)
      setBookings((all) => all.map((b) => (b._id === booking._id ? data.booking : b)))
      return true
    } catch (err) {
      setError(getError(err))
      return false
    } finally {
      setSavingId('')
    }
  }

  const onStatus = (booking, status) => {
    if (status === 'cancelled') {
      setError('')
      setCancelTarget(booking)
    } else {
      update(booking, { status })
    }
  }

  const confirmCancel = async () => {
    if (await update(cancelTarget, { status: 'cancelled' })) setCancelTarget(null)
  }

  const q = query.trim().toLowerCase()
  const list = bookings.filter((b) => {
    if (filter !== 'all' && b.status !== filter) return false
    if (!q) return true
    return [b.user?.name, b.user?.email, b.pet?.name, b.service?.name, b.provider?.name]
      .some((v) => v?.toLowerCase().includes(q))
  })

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Bookings</h1>
          <p>Review bookings and update their status.</p>
        </div>
        <input
          className="input search-input"
          type="search"
          placeholder="Search customer, pet or service..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="tabs">
        {['all', ...statuses].map((s) => (
          <button key={s} className={filter === s ? 'active' : ''} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
            <span>{s === 'all' ? bookings.length : bookings.filter((b) => b.status === s).length}</span>
          </button>
        ))}
      </div>

      {error && <div className="alert" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 240 }} />
      ) : list.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No bookings found" text="Try a different filter or search." />
      ) : (
        <div className="card table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th><th>Pet</th><th>Service</th><th>When</th><th>Price</th><th>Status</th><th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b._id}>
                  <td>
                    {b.user?.name || '—'}
                    <small>{b.user?.email}</small>
                  </td>
                  <td>{b.pet?.name || '—'}</td>
                  <td>
                    {b.service?.name || '—'}
                    <small>{b.packageName}</small>
                  </td>
                  <td>
                    {prettyDate(b.date)}
                    <small>{b.time}</small>
                  </td>
                  <td><strong>${b.price}</strong></td>
                  <td>
                    <select className="input table-select" value={b.status} disabled={savingId === b._id} onChange={(e) => onStatus(b, e.target.value)}>
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <select className="input table-select" value={b.paymentStatus} disabled={savingId === b._id} onChange={(e) => update(b, { paymentStatus: e.target.value })}>
                      {payments.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cancelTarget && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`${cancelTarget.service?.name} for ${cancelTarget.pet?.name} (${cancelTarget.user?.name}) on ${prettyDate(cancelTarget.date)} at ${cancelTarget.time} will be cancelled.`}
          confirmLabel="Cancel Booking"
          busy={savingId === cancelTarget._id}
          error={error}
          onConfirm={confirmCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </>
  )
}
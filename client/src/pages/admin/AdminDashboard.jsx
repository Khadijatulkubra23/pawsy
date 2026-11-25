import { useEffect, useState } from 'react'
import { CalendarDays, Clock, DollarSign, Scissors, Store, Users } from 'lucide-react'
import api, { getError } from '../../api/axios'
import { prettyDate } from '../../utils/dates'

const money = (n) => `$${n.toLocaleString()}`
const monthLabel = (key) => new Date(`${key}-01T00:00:00`).toLocaleDateString('en-US', { month: 'short' })

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setData(data))
      .catch((err) => setError(getError(err)))
  }, [])

  if (error) return <div className="alert">{error}</div>

  if (!data) {
    return (
      <>
        <div className="stat-grid">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 96 }} />)}
        </div>
        <div className="skeleton" style={{ height: 300, marginTop: '1.5rem' }} />
      </>
    )
  }

  const { stats: s, chart, popular, recentBookings, recentUsers } = data
  const maxRevenue = Math.max(...chart.map((m) => m.revenue), 1)
  const maxPopular = popular[0]?.bookings || 1

  const cards = [
    { icon: Users, label: 'Total Users', value: s.totalUsers },
    { icon: Store, label: 'Total Providers', value: s.totalProviders },
    { icon: Scissors, label: 'Total Services', value: s.totalServices },
    { icon: CalendarDays, label: 'Total Bookings', value: s.totalBookings },
    { icon: DollarSign, label: 'Revenue', value: money(s.revenue) },
    { icon: Clock, label: 'Pending Bookings', value: s.pendingBookings },
  ]

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p>A quick look at how Pawsy is doing.</p>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map(({ icon: Icon, ...c }) => (
          <div key={c.label} className="card stat">
            <span className="stat-icon"><Icon size={22} /></span>
            <div>
              <strong>{c.value}</strong>
              <small>{c.label}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-two">
        <div className="card panel">
          <h3>Revenue Overview</h3>
          <p className="panel-sub">Completed bookings, last 6 months</p>
          <div className="chart">
            {chart.map((m) => (
              <div key={m.month} className="bar-col">
                <span className="bar-val">{money(m.revenue)}</span>
                <div className="bar-track">
                  <div className="bar" style={{ height: `${Math.max((m.revenue / maxRevenue) * 100, 3)}%` }} />
                </div>
                <strong>{monthLabel(m.month)}</strong>
                <small>{m.bookings} booking{m.bookings === 1 ? '' : 's'}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="card panel">
          <h3>Popular Services</h3>
          <p className="panel-sub">By number of bookings</p>
          {popular.length === 0 ? (
            <p>No bookings yet.</p>
          ) : (
            <ul className="pop-list">
              {popular.map((p) => (
                <li key={p._id}>
                  <div className="row-between">
                    <span>{p.name}</span>
                    <strong>{p.bookings}</strong>
                  </div>
                  <div className="pop-bar"><span style={{ width: `${(p.bookings / maxPopular) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="admin-two">
        <div className="card panel">
          <h3>Recent Bookings</h3>
          {recentBookings.length === 0 ? (
            <p>No bookings yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table compact">
                <thead>
                  <tr><th>Pet</th><th>Service</th><th>Customer</th><th>Date</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b._id}>
                      <td>{b.pet?.name || '—'}</td>
                      <td>{b.service?.name || '—'}</td>
                      <td>{b.user?.name || '—'}</td>
                      <td>{prettyDate(b.date)}</td>
                      <td><span className={`status ${b.status}`}>{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card panel">
          <h3>Recent Users</h3>
          <ul className="recent">
            {recentUsers.map((u) => (
              <li key={u._id}>
                <div>
                  <strong>{u.name}</strong>
                  <small>{u.email}</small>
                </div>
                <span className="status completed">{u.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, CalendarPlus, PawPrint, Search } from 'lucide-react'
import api, { getError } from '../../api/axios'
import Avatar from '../../components/Avatar'
import { useAuth } from '../../context/AuthContext'
import { toKey, prettyDate } from '../../utils/dates'

export default function DashboardHome() {
  const { user } = useAuth()
  const [pets, setPets] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/pets'), api.get('/bookings')])
      .then(([p, b]) => {
        setPets(p.data.pets)
        setBookings(b.data.bookings)
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [])

  const today = toKey(new Date())
  const upcoming = bookings
    .filter((b) => ['pending', 'confirmed'].includes(b.status) && b.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
  const next = upcoming[0]

  return (
    <>
      <div className="dash-head">
        <div className="welcome">
          <Avatar src={user.avatar} size={56} />
          <div>
            <h1>Welcome back, {user.name.split(' ')[0]}! 🐾</h1>
            <p>Here's what's happening with your pets.</p>
          </div>
        </div>
        <Link to="/services" className="btn btn-primary btn-sm">Book a Service</Link>
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="dash-grid">
          <div className="skeleton" style={{ height: 180 }} />
          <div className="skeleton" style={{ height: 180 }} />
        </div>
      ) : (
        <>
          <div className="dash-grid">
            <div className="card dash-card">
              <h3>Upcoming Booking</h3>
              {next ? (
                <>
                  <p className="big">{next.service?.name}</p>
                  <p className="bk-line"><CalendarDays size={15} /> {prettyDate(next.date)} · {next.time}</p>
                  <p className="bk-line"><PawPrint size={15} /> {next.pet?.name} with {next.provider?.name}</p>
                  <Link to="/dashboard/bookings" className="link-coral">View Details →</Link>
                </>
              ) : (
                <>
                  <p>No upcoming bookings yet.</p>
                  <Link to="/services" className="link-coral">Find a Service →</Link>
                </>
              )}
            </div>

            <div className="card dash-card">
              <h3>My Pets</h3>
              <p className="big">{pets.length} {pets.length === 1 ? 'Pet' : 'Pets'}</p>
              <p>{pets.length ? pets.map((p) => p.name).join(', ') : 'Add your first furry family member.'}</p>
              <Link to="/dashboard/pets" className="link-coral">{pets.length ? 'Manage Pets →' : 'Add a Pet →'}</Link>
            </div>
          </div>

          <div className="card dash-card" style={{ marginTop: '1.5rem' }}>
            <div className="row-between">
              <h3>Recent Bookings</h3>
              {bookings.length > 0 && <Link to="/dashboard/bookings" className="link-coral">View All</Link>}
            </div>
            {bookings.length === 0 ? (
              <p>No bookings yet. Your pet's next favorite day could be one click away.</p>
            ) : (
              <ul className="recent">
                {bookings.slice(0, 3).map((b) => (
                  <li key={b._id}>
                    <div>
                      <strong>{b.service?.name} · {b.pet?.name}</strong>
                      <small>{prettyDate(b.date)} · {b.time}</small>
                    </div>
                    <span className={`status ${b.status}`}>{b.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="quick">
            <Link to="/services" className="card card-hover quick-item">
              <span className="quick-icon"><CalendarPlus size={18} /></span> Book a Service
            </Link>
            <Link to="/dashboard/pets" className="card card-hover quick-item">
              <span className="quick-icon"><PawPrint size={18} /></span> Add a Pet
            </Link>
            <Link to="/services" className="card card-hover quick-item">
              <span className="quick-icon"><Search size={18} /></span> Browse Services
            </Link>
          </div>
        </>
      )}
    </>
  )
}
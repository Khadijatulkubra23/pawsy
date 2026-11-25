import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, PawPrint } from 'lucide-react'
import api, { getError } from '../../api/axios'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import ReviewModal from '../../components/ReviewModal'
import EmptyState from '../../components/EmptyState'
import { useToast } from '../../context/ToastContext'
import { nextDays, prettyDate } from '../../utils/dates'

const tabs = [
  { key: 'upcoming', label: 'Upcoming', match: ['pending', 'confirmed'] },
  { key: 'completed', label: 'Completed', match: ['completed'] },
  { key: 'cancelled', label: 'Cancelled', match: ['cancelled'] },
]

function RescheduleModal({ booking, onClose, onSaved }) {
  const serviceId = booking.service._id
  const [timeSlots, setTimeSlots] = useState([])
  const [taken, setTaken] = useState([])
  const [date, setDate] = useState(booking.date)
  const [time, setTime] = useState(booking.time)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const days = nextDays(14)

  useEffect(() => {
    api.get(`/services/${serviceId}`)
      .then(({ data }) => setTimeSlots(data.service.timeSlots))
      .catch((err) => setError(getError(err)))
  }, [serviceId])

  useEffect(() => {
    let ignore = false
    api.get('/bookings/slots', { params: { service: serviceId, date } })
      .then(({ data }) => {
        if (!ignore) setTaken(data.taken.filter((t) => !(date === booking.date && t === booking.time)))
      })
      .catch(() => !ignore && setTaken([]))
    return () => { ignore = true }
  }, [serviceId, date, booking.date, booking.time])

  const changed = date !== booking.date || time !== booking.time

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      const { data } = await api.put(`/bookings/${booking._id}`, { date, time })
      onSaved(data.booking)
    } catch (err) {
      setError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Reschedule Booking" onClose={onClose}>
      <p className="bk-sub">Currently: {prettyDate(booking.date)} · {booking.time}</p>
      <div className="dates">
        {days.map((d) => (
          <button key={d.key} type="button" className={`date-chip ${date === d.key ? 'active' : ''}`} onClick={() => { setDate(d.key); setTime('') }}>
            <small>{d.day}</small><strong>{d.num}</strong><small>{d.month}</small>
          </button>
        ))}
      </div>
      <div className="slots">
        {timeSlots.map((t) => (
          <button key={t} type="button" disabled={taken.includes(t)} className={`slot ${time === t ? 'active' : ''}`} onClick={() => setTime(t)}>{t}</button>
        ))}
      </div>
      {error && <div className="alert" style={{ marginTop: '1rem' }}>{error}</div>}
      <div className="modal-actions">
        <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={save} disabled={!changed || !time || saving}>
          {saving ? 'Saving...' : 'Save New Time'}
        </button>
      </div>
    </Modal>
  )
}

export default function MyBookings() {
  const toast = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('upcoming')
  const [open, setOpen] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const [rescheduling, setRescheduling] = useState(null)
  const [reviewing, setReviewing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [cancelError, setCancelError] = useState('')

  useEffect(() => {
    api.get('/bookings')
      .then(({ data }) => setBookings(data.bookings))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [])

  const current = tabs.find((t) => t.key === tab)
  const list = bookings.filter((b) => current.match.includes(b.status))

  const cancel = async () => {
    setBusy(true)
    setCancelError('')
    try {
      await api.delete(`/bookings/${cancelling._id}`)
      setBookings((all) => all.map((b) => (b._id === cancelling._id ? { ...b, status: 'cancelled' } : b)))
      setCancelling(null)
      toast.success('Booking cancelled')
    } catch (err) {
      setCancelError(getError(err))
    } finally {
      setBusy(false)
    }
  }

  const rescheduled = (updated) => {
    setBookings((all) => all.map((b) => (b._id === updated._id ? updated : b)))
    setRescheduling(null)
    toast.success('Booking rescheduled')
  }

  const reviewed = (id) => {
    setBookings((all) => all.map((b) => (b._id === id ? { ...b, reviewed: true } : b)))
    setReviewing(null)
    toast.success('Thanks for your review! 💗')
  }

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>My Bookings</h1>
          <p>Everything you've booked, all in one place.</p>
        </div>
      </div>

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
            {t.label} <span>{bookings.filter((b) => t.match.includes(b.status)).length}</span>
          </button>
        ))}
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <div className="skeleton" style={{ height: 160 }} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={tab === 'upcoming' ? 'No adventures booked yet 🐾' : `No ${tab} bookings`}
          text={tab === 'upcoming' ? "Your pet's next favorite day could be one click away." : 'Nothing to show here right now.'}
        >
          {tab === 'upcoming' && <Link to="/services" className="btn btn-primary">Find a Service</Link>}
        </EmptyState>
      ) : (
        <div className="bk-list">
          {list.map((b) => (
            <div key={b._id} className="card bk-card">
              <div className="bk-main">
                <div className="row-between">
                  <h3>{b.service?.name}</h3>
                  <span className={`status ${b.status}`}>{b.status}</span>
                </div>
                <p className="bk-line"><PawPrint size={15} /> {b.pet?.name} · {b.provider?.name}</p>
                <p className="bk-line"><CalendarDays size={15} /> {prettyDate(b.date)} · {b.time}</p>
                <p className="bk-price">${b.price}</p>

                {open === b._id && (
                  <div className="bk-details">
                    {b.packageName && <p><strong>Package:</strong> {b.packageName}</p>}
                    <p><strong>Payment:</strong> {b.paymentStatus}</p>
                    <p><strong>Notes:</strong> {b.notes || 'None'}</p>
                  </div>
                )}

                <div className="pet-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => setOpen(open === b._id ? null : b._id)}>
                    {open === b._id ? 'Hide Details' : 'View Details'}
                  </button>
                  {tab === 'upcoming' && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => setRescheduling(b)}>Reschedule</button>
                      <button className="btn btn-outline btn-sm danger" onClick={() => { setCancelError(''); setCancelling(b) }}>Cancel Booking</button>
                    </>
                  )}
                  {tab === 'completed' && (
                    b.reviewed
                      ? <span className="reviewed">Reviewed ✓</span>
                      : <button className="btn btn-primary btn-sm" onClick={() => setReviewing(b)}>Leave a Review</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`${cancelling.service?.name} for ${cancelling.pet?.name} on ${prettyDate(cancelling.date)} at ${cancelling.time} will be cancelled.`}
          confirmLabel="Cancel Booking"
          busy={busy}
          error={cancelError}
          onConfirm={cancel}
          onClose={() => setCancelling(null)}
        />
      )}

      {rescheduling && <RescheduleModal booking={rescheduling} onClose={() => setRescheduling(null)} onSaved={rescheduled} />}
      {reviewing && <ReviewModal booking={reviewing} onClose={() => setReviewing(null)} onSaved={reviewed} />}
    </>
  )
}
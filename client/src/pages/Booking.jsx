import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BadgeCheck, Check, Dog, MapPin, Plus } from 'lucide-react'
import api, { getError } from '../api/axios'
import SafeImage from '../components/SafeImage'
import EmptyState from '../components/EmptyState'
import PetIcon from '../components/PetIcon'
import './Booking.css'

const STEPS = ['Pet', 'Service', 'Provider', 'Date', 'Time', 'Review', 'Confirm']
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const toKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const nextDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i + 1)
    return {
      key: toKey(d),
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    }
  })

const prettyDate = (key) =>
  new Date(`${key}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export default function Booking() {
  const [params] = useSearchParams()
  const [step, setStep] = useState(1)

  const [pets, setPets] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [petId, setPetId] = useState('')
  const [serviceId, setServiceId] = useState(params.get('service') || '')
  const [pkgName, setPkgName] = useState(params.get('package') || '')
  const [date, setDate] = useState(() => {
    const d = params.get('date') || ''
    return DATE_RE.test(d) && d >= toKey(new Date()) ? d : ''
  })
  const [time, setTime] = useState(params.get('time') || '')
  const [notes, setNotes] = useState('')

  const [taken, setTaken] = useState([])
  const [slotsKey, setSlotsKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [booking, setBooking] = useState(null)

  const [showAdd, setShowAdd] = useState(false)
  const [petForm, setPetForm] = useState({ name: '', type: 'dog', breed: '', age: '' })
  const [petError, setPetError] = useState('')
  const [savingPet, setSavingPet] = useState(false)

  const days = nextDays(14)

  useEffect(() => {
    Promise.all([api.get('/pets'), api.get('/services?limit=50')])
      .then(([p, s]) => {
        setPets(p.data.pets)
        setServices(s.data.services)
        if (!p.data.pets.length) setShowAdd(true)

        const svc = s.data.services.find((x) => x._id === serviceId)
        if (!svc) {
          setServiceId('')
          setPkgName('')
          setTime('')
        } else {
          if (!svc.timeSlots.includes(time)) setTime('')
          if (!svc.packages.some((x) => x.name === pkgName)) setPkgName('')
        }
      })
      .catch((err) => setLoadError(getError(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!serviceId || !date) {
      setTaken([])
      return
    }
    let ignore = false
    api.get('/bookings/slots', { params: { service: serviceId, date } })
      .then(({ data }) => {
        if (ignore) return
        setTaken(data.taken)
        setTime((t) => (data.taken.includes(t) ? '' : t))
      })
      .catch(() => !ignore && setTaken([]))
    return () => { ignore = true }
  }, [serviceId, date, slotsKey])

  const pet = pets.find((p) => p._id === petId)
  const service = services.find((s) => s._id === serviceId)
  const pkg = service?.packages?.find((p) => p.name === pkgName) || service?.packages?.[0]
  const price = pkg ? pkg.price : service?.price

  const canNext = {
    1: !!petId,
    2: !!service,
    3: true,
    4: !!date,
    5: !!time,
  }[step]

  const next = () => {
    if (step === 1 && service && date && time && service.timeSlots.includes(time)) setStep(6)
    else setStep(step + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectService = (s) => {
    setServiceId(s._id)
    setPkgName('')
    setTime('')
  }

  const addPet = async (e) => {
    e.preventDefault()
    if (!petForm.name.trim()) return setPetError("Please enter your pet's name")
    setSavingPet(true)
    setPetError('')
    try {
      const { data } = await api.post('/pets', {
        name: petForm.name.trim(),
        type: petForm.type,
        breed: petForm.breed.trim() || undefined,
        age: petForm.age !== '' ? Number(petForm.age) : undefined,
      })
      setPets([data.pet, ...pets])
      setPetId(data.pet._id)
      setShowAdd(false)
      setPetForm({ name: '', type: 'dog', breed: '', age: '' })
    } catch (err) {
      setPetError(getError(err))
    } finally {
      setSavingPet(false)
    }
  }

  const confirm = async () => {
    setSubmitting(true)
    setSubmitError('')
    try {
      const { data } = await api.post('/bookings', {
        pet: petId,
        service: serviceId,
        packageName: pkg?.name || '',
        date,
        time,
        notes: notes.trim(),
      })
      setBooking(data.booking)
      setStep(7)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      const msg = getError(err)
      setSubmitError(msg)
      if (msg.includes('booked')) {
        setTime('')
        setSlotsKey((k) => k + 1)
        setStep(5)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container booking-wrap">
        <div className="skeleton" style={{ height: 420 }} />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="container" style={{ padding: '4rem 1rem' }}>
        <EmptyState icon={Dog} title="Something went wrong" text={loadError}>
          <Link to="/services" className="btn btn-primary">Browse Services</Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="container booking-wrap">
      <header className="booking-head">
        <span className="hand">almost there 🐾</span>
        <h1>Book a Service</h1>
      </header>

      <ol className="stepper">
        {STEPS.map((label, i) => {
          const n = i + 1
          const done = step > n || step === 7
          return (
            <li key={label} className={`st ${step === n ? 'active' : ''} ${done ? 'done' : ''}`}>
              <span>{done ? <Check size={16} strokeWidth={3} /> : n}</span>
              <small>{label}</small>
            </li>
          )
        })}
      </ol>

      <div className="card booking-card">
        {step === 1 && (
          <>
            <h2>Select Your Pet</h2>
            <p className="bk-sub">Choose the pet for this service.</p>
            <div className="opts">
              {pets.map((p) => (
                <button key={p._id} type="button" className={`opt ${petId === p._id ? 'selected' : ''}`} onClick={() => setPetId(p._id)}>
                  <SafeImage src={p.photo} alt={p.name} className="opt-avatar" fallback={<PetIcon type={p.type} size={32} />} />
                  <strong>{p.name}</strong>
                  <small>{p.type}{p.age != null ? ` · ${p.age} yr${p.age === 1 ? '' : 's'}` : ''}</small>
                </button>
              ))}
              <button type="button" className="opt add" onClick={() => setShowAdd(true)}>
                <span className="opt-plus"><Plus size={30} /></span>
                <small>Add New Pet</small>
              </button>
            </div>

            {showAdd && (
              <form className="pet-form" onSubmit={addPet} noValidate>
                <h3>Add a new pet</h3>
                {petError && <div className="alert">{petError}</div>}
                <div className="pet-form-grid">
                  <input className="input" placeholder="Pet name" value={petForm.name} onChange={(e) => setPetForm({ ...petForm, name: e.target.value })} />
                  <select className="input" value={petForm.type} onChange={(e) => setPetForm({ ...petForm, type: e.target.value })}>
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="bird">Bird</option>
                    <option value="rabbit">Rabbit</option>
                    <option value="other">Other</option>
                  </select>
                  <input className="input" placeholder="Breed (optional)" value={petForm.breed} onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })} />
                  <input className="input" type="number" min="0" max="40" step="0.5" placeholder="Age in years" value={petForm.age} onChange={(e) => setPetForm({ ...petForm, age: e.target.value })} />
                </div>
                <div className="pet-form-actions">
                  <button className="btn btn-primary btn-sm" type="submit" disabled={savingPet}>{savingPet ? 'Saving...' : 'Save Pet'}</button>
                  {pets.length > 0 && <button className="btn btn-outline btn-sm" type="button" onClick={() => setShowAdd(false)}>Cancel</button>}
                </div>
              </form>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <h2>Select a Service</h2>
            <p className="bk-sub">What does {pet?.name || 'your pet'} need?</p>
            <div className="opts svc-opts">
              {services.map((s) => (
                <button key={s._id} type="button" className={`opt row ${serviceId === s._id ? 'selected' : ''}`} onClick={() => selectService(s)}>
                  <strong>{s.name}</strong>
                  <small>{s.provider?.name}</small>
                  <span className="opt-price">From ${s.price}</span>
                </button>
              ))}
            </div>
            {service?.packages?.length > 0 && (
              <div className="pkg-pick">
                <h3>Choose a package</h3>
                <div className="slots">
                  {service.packages.map((p) => (
                    <button key={p.name} type="button" className={`slot ${pkg?.name === p.name ? 'active' : ''}`} onClick={() => setPkgName(p.name)}>
                      {p.name} · ${p.price}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {step === 3 && service && (
          <>
            <h2>Your Provider</h2>
            <p className="bk-sub">{service.name} is provided by:</p>
            <div className="provider-line">
              <SafeImage src={service.provider?.avatar} alt={service.provider?.name} className="provider-pic" />
              <div>
                <h3>{service.provider?.name}</h3>
                <p className="icon-line"><MapPin size={14} /> {service.provider?.location}</p>
                {service.provider?.verified && <span className="badge"><BadgeCheck size={14} /> Verified</span>}
              </div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2>Pick a Date</h2>
            <p className="bk-sub">Choose a day that works for you.</p>
            <div className="dates">
              {days.map((d) => (
                <button key={d.key} type="button" className={`date-chip ${date === d.key ? 'active' : ''}`} onClick={() => setDate(d.key)}>
                  <small>{d.day}</small>
                  <strong>{d.num}</strong>
                  <small>{d.month}</small>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 5 && service && (
          <>
            <h2>Pick a Time</h2>
            <p className="bk-sub">{date && prettyDate(date)}</p>
            <div className="slots">
              {service.timeSlots.map((t) => (
                <button key={t} type="button" disabled={taken.includes(t)} className={`slot ${time === t ? 'active' : ''}`} onClick={() => setTime(t)}>
                  {t}
                </button>
              ))}
            </div>
            {taken.length > 0 && <p className="bk-hint">Crossed-out times are already booked.</p>}
          </>
        )}

        {step === 6 && service && pet && (
          <>
            <h2>Review Your Booking</h2>
            <p className="bk-sub">Make sure everything looks right.</p>
            <dl className="summary">
              <div><dt>Pet</dt><dd>{pet.name}</dd></div>
              <div><dt>Service</dt><dd>{service.name}{pkg ? ` · ${pkg.name}` : ''}</dd></div>
              <div><dt>Provider</dt><dd>{service.provider?.name}</dd></div>
              <div><dt>Date</dt><dd>{prettyDate(date)}</dd></div>
              <div><dt>Time</dt><dd>{time}</dd></div>
              <div className="total"><dt>Total</dt><dd>${price}</dd></div>
            </dl>
            <label className="notes">
              Notes for the provider (optional)
              <textarea className="input" rows="3" maxLength="500" placeholder="Anything we should know? Allergies, nerves, favorite treats..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            {submitError && <div className="alert">{submitError}</div>}
          </>
        )}

        {step === 7 && booking && (
          <div className="confirmed">
            <svg className="check" viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="24" />
              <path d="M14 27l8 8 16-17" />
            </svg>
            <h2>Booking Confirmed! 🐾</h2>
            <p>Your pet is all set.</p>
            <dl className="summary">
              <div><dt>Service</dt><dd>{booking.service?.name}{booking.packageName ? ` · ${booking.packageName}` : ''}</dd></div>
              <div><dt>Pet</dt><dd>{booking.pet?.name}</dd></div>
              <div><dt>Provider</dt><dd>{booking.provider?.name}</dd></div>
              <div><dt>Date</dt><dd>{prettyDate(booking.date)}</dd></div>
              <div><dt>Time</dt><dd>{booking.time}</dd></div>
              <div className="total"><dt>Price</dt><dd>${booking.price}</dd></div>
            </dl>
            <div className="confirmed-actions">
              <Link to="/dashboard/bookings" className="btn btn-primary">View My Booking</Link>
              <Link to="/services" className="btn btn-outline">Book Another</Link>
            </div>
          </div>
        )}

        {step < 7 && (
          <div className="bk-nav">
            {step > 1 ? <button className="btn btn-outline" onClick={() => setStep(step - 1)}>← Back</button> : <span />}
            {step < 6 ? (
              <button className="btn btn-primary" disabled={!canNext} onClick={next}>Next Step →</button>
            ) : (
              <button className="btn btn-primary" disabled={submitting} onClick={confirm}>
                {submitting ? 'Booking...' : 'Confirm Booking 🐾'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
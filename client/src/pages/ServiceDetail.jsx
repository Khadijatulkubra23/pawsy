import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, Dog, MapPin, Star } from 'lucide-react'
import api from '../api/axios'
import SafeImage from '../components/SafeImage'
import EmptyState from '../components/EmptyState'
import HeartButton from '../components/HeartButton'
import ReviewCard from '../components/ReviewCard'
import './ServiceDetail.css'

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

export default function ServiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [service, setService] = useState(null)
  const [reviews, setReviews] = useState([])
  const [reviewTotal, setReviewTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')

  const [activeImg, setActiveImg] = useState(0)
  const [pkg, setPkg] = useState(0)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [pickError, setPickError] = useState('')

  const days = nextDays(14)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setNotFound(false)
    setError('')
    setReviews([])
    setReviewTotal(0)
    setActiveImg(0)
    setPkg(0)
    setDate('')
    setTime('')
    setPickError('')

    api.get(`/services/${id}`)
      .then(({ data }) => !ignore && setService(data.service))
      .catch((err) => {
        if (ignore) return
        if (err.response?.status === 404 || err.response?.status === 400) setNotFound(true)
        else setError("We couldn't load this service. Please try again in a moment.")
      })
      .finally(() => !ignore && setLoading(false))

    api.get('/reviews', { params: { service: id, limit: 6 } })
      .then(({ data }) => {
        if (ignore) return
        setReviews(data.reviews)
        setReviewTotal(data.total)
      })
      .catch(() => {})

    window.scrollTo(0, 0)
    return () => { ignore = true }
  }, [id])

  const handleBook = () => {
    if (!date || !time) {
      setPickError('Please choose a date and a time first 🐾')
      return
    }
    const params = new URLSearchParams({
      service: service._id,
      package: service.packages?.[pkg]?.name || '',
      date,
      time,
    })
    navigate(`/booking?${params.toString()}`)
  }

  if (loading) {
    return (
      <div className="container detail-wrap">
        <div className="detail-grid">
          <div className="skeleton" style={{ height: 420 }} />
          <div className="skeleton" style={{ height: 420 }} />
        </div>
      </div>
    )
  }

  if (notFound || error) {
    return (
      <div className="container" style={{ padding: '4rem 1rem' }}>
        <EmptyState
          icon={Dog}
          title={notFound ? 'Service not found' : 'Something went wrong'}
          text={notFound ? "We couldn't find that service." : error}
        >
          <Link to="/services" className="btn btn-primary">Browse Services</Link>
        </EmptyState>
      </div>
    )
  }

  const provider = service.provider
  const selected = service.packages?.[pkg]
  const images = service.images?.length ? service.images : [null]

  return (
    <div className="container detail-wrap">
      <nav className="crumbs">
        <Link to="/services">← Services</Link>
      </nav>

      <div className="detail-grid">
        <div className="gallery">
          <div className="gallery-main">
            <HeartButton service={service} />
            <SafeImage src={images[activeImg]} alt={service.name} />
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, i) => (
                <button
                  key={i}
                  className={`thumb ${i === activeImg ? 'active' : ''}`}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <SafeImage src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="badge">{service.category}</span>
          <h1>{service.name}</h1>
          <p className="detail-rating">
            <span className="stars star-row">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} fill="currentColor" />)}</span> {service.rating} <span>({service.numReviews} reviews)</span>
          </p>
          <p className="detail-price">From <strong>${service.price}</strong></p>
          <p>{service.description}</p>

          {provider && (
            <div className="card provider-box">
              <SafeImage src={provider.avatar} alt={provider.name} className="provider-avatar" />
              <div>
                <small>Provider Information</small>
                <h3><Link to={`/providers/${provider._id}`}>{provider.name}</Link></h3>
                <p className="icon-line">
                  <Star size={13} fill="#f0b429" stroke="#f0b429" /> {provider.rating} ({provider.numReviews} reviews) <MapPin size={13} /> {provider.location}
                </p>
                {provider.availableToday && <p className="available">● Available Today</p>}
              </div>
            </div>
          )}
        </div>
      </div>

      {service.packages?.length > 0 && (
        <section className="detail-section">
          <h2>Packages</h2>
          <div className="packages">
            {service.packages.map((p, i) => (
              <button
                key={p.name}
                className={`card package ${i === pkg ? 'selected' : ''}`}
                onClick={() => setPkg(i)}
              >
                <h3>{p.name}</h3>
                <p className="package-price">${p.price}</p>
                <ul>
                  {p.features.map((f) => <li key={f}><Check size={14} strokeWidth={3} /> {f}</li>)}
                </ul>
                <span className="package-select">{i === pkg ? 'Selected ✓' : 'Select'}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="detail-section card schedule">
        <h2>Available Date &amp; Time</h2>

        <div className="dates">
          {days.map((d) => (
            <button
              key={d.key}
              className={`date-chip ${date === d.key ? 'active' : ''}`}
              onClick={() => { setDate(d.key); setPickError('') }}
            >
              <small>{d.day}</small>
              <strong>{d.num}</strong>
              <small>{d.month}</small>
            </button>
          ))}
        </div>

        <div className="slots">
          {service.timeSlots.map((t) => (
            <button
              key={t}
              className={`slot ${time === t ? 'active' : ''}`}
              onClick={() => { setTime(t); setPickError('') }}
            >
              {t}
            </button>
          ))}
        </div>

        {pickError && <p className="error-text">{pickError}</p>}

        <div className="book-bar">
          <p>
            {selected && <strong>{selected.name} · ${selected.price}</strong>}
            {date && time && <span> · {date} at {time}</span>}
          </p>
          <button className="btn btn-primary" onClick={handleBook}>Book This Service</button>
        </div>
      </section>

      <section className="detail-section">
        <h2>What pet parents say</h2>
        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first after your booking.</p>
        ) : (
          <>
            <div className="reviews-grid">
              {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
            </div>
            {reviewTotal > reviews.length && (
              <p className="review-more">Showing the latest {reviews.length} of {reviewTotal} reviews. <Link to="/reviews" className="link-coral">See all reviews →</Link></p>
            )}
          </>
        )}
      </section>
    </div>
  )
}
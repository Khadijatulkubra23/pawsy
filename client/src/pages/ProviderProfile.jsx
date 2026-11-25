import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BadgeCheck, Dog, MapPin, Scissors, Star } from 'lucide-react'
import api from '../api/axios'
import SafeImage from '../components/SafeImage'
import ServiceCard from '../components/ServiceCard'
import ReviewCard from '../components/ReviewCard'
import CategoryIcon from '../components/CategoryIcon'
import EmptyState from '../components/EmptyState'
import './ProviderProfile.css'

export default function ProviderProfile() {
  const { id } = useParams()
  const [provider, setProvider] = useState(null)
  const [services, setServices] = useState([])
  const [reviews, setReviews] = useState([])
  const [reviewTotal, setReviewTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setNotFound(false)
    setError('')

    Promise.all([
      api.get(`/providers/${id}`),
      api.get('/services', { params: { provider: id, limit: 50 } }),
      api.get('/reviews', { params: { provider: id, limit: 6 } }),
    ])
      .then(([p, s, r]) => {
        if (ignore) return
        setProvider(p.data.provider)
        setServices(s.data.services)
        setReviews(r.data.reviews)
        setReviewTotal(r.data.total)
      })
      .catch((err) => {
        if (ignore) return
        const status = err.response?.status
        if (status === 404 || status === 400) setNotFound(true)
        else setError("We couldn't load this provider. Please try again in a moment.")
      })
      .finally(() => !ignore && setLoading(false))

    window.scrollTo(0, 0)
    return () => { ignore = true }
  }, [id])

  if (loading) {
    return (
      <div className="container provider-page">
        <div className="skeleton" style={{ height: 340 }} />
        <div className="grid-services" style={{ marginTop: '2rem' }}>
          <div className="skeleton" style={{ height: 300 }} />
          <div className="skeleton" style={{ height: 300 }} />
        </div>
      </div>
    )
  }

  if (notFound || error) {
    return (
      <div className="container" style={{ padding: '4rem 1rem' }}>
        <EmptyState
          icon={Dog}
          title={notFound ? 'Provider not found' : 'Something went wrong'}
          text={notFound ? "We couldn't find that provider." : error}
        >
          <Link to="/services" className="btn btn-primary">Browse Services</Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="container provider-page">
      <nav className="crumbs">
        <Link to="/services">← Services</Link>
      </nav>

      <div className="card provider-hero">
        <div className="provider-hero-img">
          <SafeImage src={provider.avatar} alt={provider.name} />
        </div>

        <div className="provider-hero-info">
          <div className="provider-title">
            <h1>{provider.name}</h1>
            {provider.verified && <span className="badge"><BadgeCheck size={14} /> Verified</span>}
          </div>

          {provider.tagline && <p className="provider-tagline">{provider.tagline}</p>}

          <p className="provider-stats">
            <Star size={15} fill="#f0b429" stroke="#f0b429" /> {provider.rating} <span>({provider.numReviews} reviews)</span>
            <MapPin size={15} /> <span>{provider.location}</span>
          </p>

          {provider.description && <p>{provider.description}</p>}

          <div className="cat-tags">
            {provider.categories.map((c) => (
              <span key={c} className="badge"><CategoryIcon category={c} size={14} /> {c}</span>
            ))}
          </div>

          <div className="provider-cta">
            <strong>From ${provider.startingPrice}</strong>
            {provider.availableToday && <span className="available">● Available Today</span>}
            {services.length > 0 && <a href="#services" className="btn btn-primary btn-sm">View Services</a>}
          </div>
        </div>
      </div>

      <section id="services" className="provider-section">
        <h2>Services by {provider.name}</h2>
        {services.length === 0 ? (
          <EmptyState icon={Scissors} title="No services yet" text="This provider hasn't listed any services right now." />
        ) : (
          <div className="grid-services">
            {services.map((s) => <ServiceCard key={s._id} service={s} />)}
          </div>
        )}
      </section>

      <section className="provider-section">
        <h2>What pet parents say</h2>
        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first after your booking.</p>
        ) : (
          <>
            <div className="reviews-grid">
              {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
            </div>
            {reviewTotal > reviews.length && <p className="review-more">Showing the latest {reviews.length} of {reviewTotal} reviews.</p>}
          </>
        )}
      </section>
    </div>
  )
}
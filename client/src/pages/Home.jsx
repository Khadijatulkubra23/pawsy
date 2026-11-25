import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import Hero from '../components/Hero'
import ServiceCard from '../components/ServiceCard'
import ProviderCard from '../components/ProviderCard'
import HowItWorks from '../components/HowItWorks'
import OfferBanner from '../components/OfferBanner'
import ReviewsCarousel from '../components/ReviewsCarousel'
import CardSkeleton from '../components/CardSkeleton'
import Reveal from '../components/Reveal'
import './Home.css'
import { PawPrint } from 'lucide-react'

export default function Home() {
  const [services, setServices] = useState([])
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/services?limit=6'), api.get('/providers?limit=4')])
      .then(([s, p]) => {
        setServices(s.data.services)
        setProviders(p.data.providers)
      })
      .catch(() => setError("We couldn't load services right now. Please try again in a moment."))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Hero />

      <section className="container section">
        <Reveal className="section-head">
          <div>
            <span className="badge"><PawPrint size={14} /> Our Services</span>
            <h2>Everything Your Pet Needs</h2>
            <p>From everyday care to special occasions, find trusted services your furry friend will love.</p>
          </div>
          <Link to="/services" className="link-coral">View All Services →</Link>
        </Reveal>
        {error && <p className="error-text">{error}</p>}
        <Reveal className="grid-services stagger">
          {loading ? <CardSkeleton count={6} height={340} /> : services.map((s) => <ServiceCard key={s._id} service={s} />)}
        </Reveal>
      </section>

      <HowItWorks />

      <section className="container section">
        <Reveal className="section-head">
          <div>
            <h2>Meet Our Pet Care Pros</h2>
            <p>Trusted providers. Genuine care.</p>
          </div>
          <Link to="/services" className="link-coral">View All Providers →</Link>
        </Reveal>
        <Reveal className="grid-providers stagger">
          {loading ? <CardSkeleton count={4} height={380} /> : providers.map((p) => <ProviderCard key={p._id} provider={p} />)}
        </Reveal>
      </section>

      <OfferBanner />
      <ReviewsCarousel />
    </>
  )
}
import { Link } from 'react-router-dom'
import { Check, Heart, PawPrint, Sparkles, Star } from 'lucide-react'
import SafeImage from './SafeImage'

export default function Hero() {
  return (
    <section className="hero container">
      <div className="hero-grid">
        <div className="hero-text">
          <span className="badge"><PawPrint size={14} /> Trusted by 1,000+ Pet Parents</span>
          <h1>
            Love them. Care for them.<br />
            Keep their tails wagging.
          </h1>
          <p className="hero-sub">
            From grooming and boarding to daily walks and wellness care, Pawsy makes finding trusted pet services simple.
          </p>
          <div className="hero-buttons">
            <Link to="/booking" className="btn btn-primary">Book a Service →</Link>
            <Link to="/services" className="btn btn-outline">Explore Services</Link>
          </div>
          <ul className="trust">
            <li><Check size={16} strokeWidth={3} /> Trusted Care</li>
            <li><Check size={16} strokeWidth={3} /> Verified Providers</li>
            <li><Check size={16} strokeWidth={3} /> Flexible Booking</li>
          </ul>
        </div>

        <div className="hero-art">
          <span className="deco d1 float"><Heart size={26} fill="currentColor" /></span>
          <span className="deco d2 float"><PawPrint size={26} fill="currentColor" /></span>
          <span className="deco d3 float"><Sparkles size={26} fill="currentColor" /></span>
          <span className="hand hero-hand">Happy Pets,<br />Happy Lives</span>
          <div className="blob">
            <SafeImage src="/images/hero.jpg" alt="Happy dog and cat" />
          </div>
          <div className="float-card rating-card">
            <strong className="rating-line">
              4.9
              <span className="stars star-row">
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} fill="currentColor" />)}
              </span>
            </strong>
            <small>1,000+ happy pet parents</small>
          </div>
          <div className="float-card loved-card">
            <PawPrint size={18} color="var(--coral)" />
            <strong>Loved by pets &amp; people</strong>
          </div>
        </div>
      </div>
    </section>
  )
}
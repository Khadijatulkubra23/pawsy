import { Link } from 'react-router-dom'
import SafeImage from './SafeImage'
import Reveal from './Reveal'

export default function OfferBanner() {
  return (
    <section className="container section">
      <Reveal className="offer">
        <div className="offer-img">
          <SafeImage src="/images/offer.jpg" alt="Happy corgi" fallback="🐕" />
        </div>
        <div className="offer-text">
          <h2>A Little Treat for Your First Visit 🐾</h2>
          <p>Get <strong>15% OFF</strong> your first Pawsy booking.</p>
          <div className="offer-actions">
            <span className="code">Use code: PAWSY15</span>
            <Link to="/services" className="btn btn-primary">Claim Offer →</Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
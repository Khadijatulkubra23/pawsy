import { Link } from 'react-router-dom'
import { BadgeCheck, MapPin, Star } from 'lucide-react'
import SafeImage from './SafeImage'

export default function ProviderCard({ provider }) {
  return (
    <div className="card card-hover provider-card">
      <div className="provider-img">
        <SafeImage src={provider.avatar} alt={provider.name} />
        {provider.verified && <span className="verified"><BadgeCheck size={13} /> Verified</span>}
      </div>
      <div className="provider-body">
        <h3>{provider.name}</h3>
        <p className="provider-tags">{provider.tagline}</p>
        <p className="provider-rating">
          <Star size={14} fill="#f0b429" stroke="#f0b429" /> {provider.rating} <span>({provider.numReviews} reviews)</span>
        </p>
        <p className="provider-meta"><MapPin size={14} /> {provider.location}</p>
        <p className="provider-meta"><strong>From ${provider.startingPrice}</strong></p>
        {provider.availableToday && <p className="available">● Available Today</p>}
        <Link to={`/providers/${provider._id}`} className="btn btn-outline btn-sm">View Profile</Link>
      </div>
    </div>
  )
}
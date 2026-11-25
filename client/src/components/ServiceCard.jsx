import { Link } from 'react-router-dom'
import SafeImage from './SafeImage'
import HeartButton from './HeartButton'
import CategoryIcon from './CategoryIcon'

export default function ServiceCard({ service }) {
  return (
    <div className="card card-hover service-card">
      <HeartButton service={service} />
      <Link to={`/services/${service._id}`} className="service-link">
        <div className="service-img">
          <SafeImage src={service.images?.[0]} alt={service.name} />
          <span className="service-icon"><CategoryIcon category={service.category} /></span>
        </div>
        <div className="service-body">
          <h3>{service.name}</h3>
          <p>{service.shortDescription}</p>
          <div className="service-foot">
            <strong>From ${service.price}</strong>
            <span className="link-coral">View Service →</span>
          </div>
        </div>
      </Link>
    </div>
  )
}
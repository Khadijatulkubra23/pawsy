import { Link } from 'react-router-dom'
import { Heart, Star } from 'lucide-react'
import SafeImage from '../../components/SafeImage'
import EmptyState from '../../components/EmptyState'
import { useFavorites } from '../../context/FavoritesContext'

export default function Favorites() {
  const { favorites, loading, toggle } = useFavorites()

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Favorites</h1>
          <p>Services you've saved for later.</p>
        </div>
      </div>

      {loading ? (
        <div className="fav-grid">
          <div className="skeleton" style={{ height: 300 }} />
          <div className="skeleton" style={{ height: 300 }} />
        </div>
      ) : favorites.length === 0 ? (
        <EmptyState icon={Heart} title="No favorites yet" text="Tap the heart on any service to save it here.">
          <Link to="/services" className="btn btn-primary">Browse Services</Link>
        </EmptyState>
      ) : (
        <div className="fav-grid">
          {favorites.map(({ service: s }) => (
            <div key={s._id} className="card card-hover fav-card">
              <Link to={`/services/${s._id}`} className="fav-img">
                <SafeImage src={s.images?.[0]} alt={s.name} />
              </Link>
              <div className="fav-body">
                <h3>{s.name}</h3>
                <p>{s.provider?.name}</p>
                <p className="provider-rating">
                  <Star size={14} fill="#f0b429" stroke="#f0b429" /> {s.rating} <span>({s.numReviews} reviews)</span>
                </p>
                <p className="bk-price">From ${s.price}</p>
                <div className="pet-actions">
                  <Link to={`/booking?service=${s._id}`} className="btn btn-primary btn-sm">Book</Link>
                  <button className="btn btn-outline btn-sm danger" onClick={() => toggle(s)}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
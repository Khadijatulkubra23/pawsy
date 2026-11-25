import { useEffect, useRef, useState } from 'react'
import api from '../api/axios'
import ReviewCard from './ReviewCard'
import CardSkeleton from './CardSkeleton'
import Reveal from './Reveal'
import './Reviews.css'

export default function ReviewsCarousel() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const track = useRef(null)

  useEffect(() => {
    api.get('/reviews', { params: { limit: 8 } })
      .then(({ data }) => setReviews(data.reviews))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const scroll = (dir) =>
    track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' })

  if (!loading && reviews.length === 0) return null

  return (
    <section className="container section">
      <Reveal className="section-head">
        <div>
          <h2>What Our Customers Say</h2>
          <p>Real stories. Happy tails.</p>
        </div>
        <div className="arrows">
          <button className="arrow" onClick={() => scroll(-1)} aria-label="Previous reviews">←</button>
          <button className="arrow" onClick={() => scroll(1)} aria-label="Next reviews">→</button>
        </div>
      </Reveal>
      <div className="carousel" ref={track}>
        {loading ? <CardSkeleton count={3} height={200} /> : reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
      </div>
    </section>
  )
}
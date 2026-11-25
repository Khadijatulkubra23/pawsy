import { useEffect, useState } from 'react'
import api, { getError } from '../api/axios'
import ReviewCard from '../components/ReviewCard'
import CardSkeleton from '../components/CardSkeleton'
import '../components/Reviews.css'
import { Heart } from 'lucide-react'
import EmptyState from '../components/EmptyState'

export default function Reviews() {
  const [reviews, setReviews] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api.get('/reviews', { params: { page, limit: 9 } })
      .then(({ data }) => {
        setReviews(data.reviews)
        setPages(data.pages)
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [page])

  const goTo = (p) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <section className="reviews-hero">
        <div className="container">
          <span className="hand">kind words 💗</span>
          <h1>What Pet Parents Say</h1>
          <p>Real stories from real pet parents. Happy tails all around.</p>
        </div>
      </section>

      <section className="container section" style={{ paddingTop: '1rem' }}>
        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <div className="reviews-grid"><CardSkeleton count={6} height={200} /></div>
        ) : reviews.length === 0 && !error ? (
          <EmptyState icon={Heart} title="No reviews yet" text="Be the first to share your Pawsy story after a completed booking." />
        ) : (
          <div className="reviews-grid">
            {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
          </div>
        )}

        {pages > 1 && !loading && (
          <div className="pagination">
            <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => goTo(page - 1)}>← Prev</button>
            <span>Page {page} of {pages}</span>
            <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => goTo(page + 1)}>Next →</button>
          </div>
        )}
      </section>
    </>
  )
}
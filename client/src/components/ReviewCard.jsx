import './Reviews.css'

export default function ReviewCard({ review }) {
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)

  return (
    <article className="card review-card">
      <p className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{stars}</p>
      <p className="review-text">“{review.comment}”</p>
      <div className="review-author">
        <span className="review-avatar">{review.name.charAt(0)}</span>
        <div>
          <strong>{review.name}</strong>
          <small>
            {review.petName ? `${review.petName}'s parent` : 'Pet Parent'}
            {review.service ? ` · ${review.service.name}` : ''}
          </small>
        </div>
      </div>
    </article>
  )
}
import { useState } from 'react'
import api, { getError } from '../api/axios'
import Modal from './Modal'
import './Reviews.css'

export default function ReviewModal({ booking, onClose, onSaved }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!rating) return setError('Please choose a star rating')
    if (comment.trim().length < 10) return setError('Please write at least 10 characters')

    setSaving(true)
    setError('')
    try {
      await api.post('/reviews', { booking: booking._id, rating, comment: comment.trim() })
      onSaved(booking._id)
    } catch (err) {
      setError(getError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Leave a Review" onClose={onClose}>
      <p className="bk-sub">How was {booking.service?.name} for {booking.pet?.name}?</p>

      <div className="star-pick" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`star-btn ${(hover || rating) >= n ? 'on' : ''}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => { setRating(n); setError('') }}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
          >
            ★
          </button>
        ))}
      </div>

      <label className="notes">
        Your review
        <textarea
          className="input"
          rows="4"
          maxLength="500"
          placeholder="Tell other pet parents about your experience..."
          value={comment}
          onChange={(e) => { setComment(e.target.value); setError('') }}
        />
      </label>

      {error && <div className="alert" style={{ marginTop: '1rem' }}>{error}</div>}

      <div className="modal-actions">
        <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={submit} disabled={saving}>
          {saving ? 'Posting...' : 'Post Review'}
        </button>
      </div>
    </Modal>
  )
}
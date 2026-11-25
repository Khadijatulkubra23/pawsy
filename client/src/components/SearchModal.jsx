import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, SearchX, X } from 'lucide-react'
import api from '../api/axios'
import CategoryIcon from './CategoryIcon'
import './SearchModal.css'

const popular = ['Grooming', 'Dog walking', 'Boarding', 'Vet', 'Daycare']

export default function SearchModal({ onClose }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const term = query.trim()

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && closeRef.current()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (term.length < 2) {
      setResults([])
      setLoading(false)
      setError(false)
      return
    }
    let ignore = false
    setLoading(true)
    setError(false)
    const timer = setTimeout(() => {
      api.get('/services', { params: { search: term, limit: 5 } })
        .then(({ data }) => !ignore && setResults(data.services))
        .catch(() => !ignore && setError(true))
        .finally(() => !ignore && setLoading(false))
    }, 300)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [term])

  const seeAll = (e) => {
    e?.preventDefault()
    if (!term) return
    navigate(`/services?search=${encodeURIComponent(term)}`)
    onClose()
  }

  return createPortal(
    <div className="search-overlay" onMouseDown={onClose}>
      <div className="search-panel card" role="dialog" aria-modal="true" aria-label="Search services" onMouseDown={(e) => e.stopPropagation()}>
        <form className="search-input-row" onSubmit={seeAll}>
          <Search size={20} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search services..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search services"
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search"><X size={18} /></button>
        </form>

        <div className="search-body">
          {term.length < 2 ? (
            <>
              <p className="search-label">Popular searches</p>
              <div className="search-chips">
                {popular.map((p) => (
                  <button key={p} type="button" className="pill" onClick={() => setQuery(p)}>{p}</button>
                ))}
              </div>
            </>
          ) : loading ? (
            <>
              <div className="skeleton" style={{ height: 56, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 56, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 56 }} />
            </>
          ) : error ? (
            <p className="search-none">We couldn't search right now. Please try again in a moment.</p>
          ) : results.length === 0 ? (
            <div className="search-none">
              <SearchX size={34} />
              <p>No matches for “{term}”.</p>
            </div>
          ) : (
            <>
              <ul className="search-results">
                {results.map((s) => (
                  <li key={s._id}>
                    <Link to={`/services/${s._id}`} className="search-result" onClick={onClose}>
                      <span className="search-result-icon"><CategoryIcon category={s.category} /></span>
                      <div>
                        <strong>{s.name}</strong>
                        <small>{s.provider?.name}</small>
                      </div>
                      <span className="price">From ${s.price}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button type="button" className="search-all" onClick={seeAll}>
                See all results for “{term}” <ArrowRight size={16} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
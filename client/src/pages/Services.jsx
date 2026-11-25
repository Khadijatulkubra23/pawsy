import { useEffect, useState } from 'react'
import api from '../api/axios'
import ServiceCard from '../components/ServiceCard'
import CardSkeleton from '../components/CardSkeleton'
import './Services.css'
import CategoryIcon from '../components/CategoryIcon'
import { SearchX } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import { useLocation } from 'react-router-dom'

const categories = [
  { value: 'all', label: 'All', icon: '🐾' },
  { value: 'grooming', label: 'Grooming', icon: '✂️' },
  { value: 'walking', label: 'Walking', icon: '🦮' },
  { value: 'boarding', label: 'Boarding', icon: '🛏️' },
  { value: 'sitting', label: 'Sitting', icon: '🏠' },
  { value: 'veterinary', label: 'Veterinary', icon: '🩺' },
  { value: 'daycare', label: 'Daycare', icon: '🎾' },
]

const priceRanges = [
  { label: 'Any price', value: '' },
  { label: 'Under $20', value: '0-20' },
  { label: '$20 – $40', value: '20-40' },
  { label: '$40+', value: '40-' },
]

export default function Services() {
  const { search: queryString, key: navKey } = useLocation()
const urlSearch = new URLSearchParams(queryString).get('search') || ''
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState(urlSearch)
  const [debounced, setDebounced] = useState(urlSearch.trim())
  const [location, setLocation] = useState('')
  const [price, setPrice] = useState('')
  const [rating, setRating] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  const [services, setServices] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  useEffect(() => {
  setSearch(urlSearch)
  setDebounced(urlSearch.trim())
  setPage(1)
}, [navKey])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')

    const params = { page, limit: 9, sort }
    if (category !== 'all') params.category = category
    if (debounced) params.search = debounced
    if (location) params.location = location
    if (rating) params.rating = rating
    if (price) {
      const [min, max] = price.split('-')
      if (min) params.minPrice = min
      if (max) params.maxPrice = max
    }

    api.get('/services', { params })
      .then(({ data }) => {
        if (ignore) return
        setServices(data.services)
        setTotal(data.total)
        setPages(data.pages)
      })
      .catch(() => !ignore && setError("We couldn't load services right now. Please try again in a moment."))
      .finally(() => !ignore && setLoading(false))

    return () => { ignore = true }
  }, [category, debounced, location, price, rating, sort, page])

  const change = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  const clearAll = () => {
    setCategory('all')
    setSearch('')
    setDebounced('')
    setLocation('')
    setPrice('')
    setRating('')
    setSort('newest')
    setPage(1)
  }

  const goToPage = (p) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = category !== 'all' || debounced || location || price || rating

  return (
    <>
      <section className="services-hero">
        <div className="container">
          <span className="hand">with love 🐾</span>
          <h1>Our Services</h1>
          <p>Trusted care for every stage of their journey.</p>
          <div className="search-bar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Search services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search services"
            />
          </div>
        </div>
      </section>

      <section className="container services-main">
        <div className="pills">
          {categories.map((c) => (
            <button
              key={c.value}
              className={`pill ${category === c.value ? 'active' : ''}`}
              onClick={() => { setCategory(c.value); setPage(1) }}
            >
              <CategoryIcon category={c.value} size={16} /> {c.label}
            </button>
          ))}
        </div>

        <div className="filters">
          <select className="input select" value={location} onChange={change(setLocation)} aria-label="Location">
            <option value="">All locations</option>
            <option value="Lahore">Lahore, PK</option>
          </select>
          <select className="input select" value={price} onChange={change(setPrice)} aria-label="Price">
            {priceRanges.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <select className="input select" value={rating} onChange={change(setRating)} aria-label="Rating">
            <option value="">Any rating</option>
            <option value="4.5">4.5+ ★</option>
            <option value="4.8">4.8+ ★</option>
          </select>
          <select className="input select" value={sort} onChange={change(setSort)} aria-label="Sort by">
            <option value="newest">Newest</option>
            <option value="rating">Top rated</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>

        {!loading && !error && (
          <p className="results-count">
            {total} {total === 1 ? 'service' : 'services'} found
            {hasFilters && <button className="clear" onClick={clearAll}>Clear filters</button>}
          </p>
        )}

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <div className="grid-services"><CardSkeleton count={6} height={340} /></div>
        ) : services.length === 0 && !error ? (
        <EmptyState icon={SearchX} title="No services found" text="Try a different search or clear your filters.">
          <button className="btn btn-primary" onClick={clearAll}>Clear Filters</button>
          </EmptyState>
        ) : (
          <div className="grid-services">
            {services.map((s) => <ServiceCard key={s._id} service={s} />)}
          </div>
        )}

        {pages > 1 && !loading && (
          <div className="pagination">
            <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => goToPage(page - 1)}>← Prev</button>
            <span>Page {page} of {pages}</span>
            <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => goToPage(page + 1)}>Next →</button>
          </div>
        )}
      </section>
    </>
  )
}
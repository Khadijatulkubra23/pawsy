import { Link } from 'react-router-dom'

export default function Logo() {
  return (
    <Link to="/" className="logo" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="var(--coral)" aria-hidden="true">
        <ellipse cx="12" cy="16" rx="5.5" ry="4.5" />
        <ellipse cx="5.5" cy="10.5" rx="2.2" ry="2.8" />
        <ellipse cx="9.5" cy="6" rx="2.2" ry="2.8" />
        <ellipse cx="14.5" cy="6" rx="2.2" ry="2.8" />
        <ellipse cx="18.5" cy="10.5" rx="2.2" ry="2.8" />
      </svg>
      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.5rem' }}>Pawsy</span>
    </Link>
  )
}
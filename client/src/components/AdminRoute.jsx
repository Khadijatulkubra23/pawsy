import { Link, Navigate, useLocation } from 'react-router-dom'
import { Lock } from 'lucide-react'
import EmptyState from './EmptyState'
import { useAuth } from '../context/AuthContext'

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 320 }} />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />

  if (user.role !== 'admin') {
    return (
      <div className="container" style={{ padding: '4rem 1rem' }}>
        <EmptyState icon={Lock} title="Admins only" text="You don't have access to this page.">
          <Link to="/" className="btn btn-primary">Take Me Home</Link>
        </EmptyState>
      </div>
    )
  }

  return children
}
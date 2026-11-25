import { Link } from 'react-router-dom'
import { Dog } from 'lucide-react'
import './Pages.css'

export default function NotFound() {
  return (
    <div className="container notfound">
      <span className="icon-badge xl float"><Dog size={64} strokeWidth={1.6} /></span>
      <h1>Oops! This page wandered off. 🐕</h1>
      <p>Looks like this little page went for a walk.</p>
      <Link to="/" className="btn btn-primary">Take Me Home</Link>
    </div>
  )
}
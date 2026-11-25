import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { CalendarDays, Heart, LayoutDashboard, LogOut, MessageSquare, PawPrint, Settings, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import './Dashboard.css'

const items = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/pets', label: 'My Pets', icon: PawPrint },
  { to: '/dashboard/bookings', label: 'My Bookings', icon: CalendarDays },
  { to: '/dashboard/favorites', label: 'Favorites', icon: Heart },
  { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export default function DashboardLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="container dash">
      <aside className="dash-side card">
        {items.map(({ icon: Icon, ...i }) => (
          <NavLink key={i.to} to={i.to} end={i.end}>
            <Icon size={18} /> {i.label}
          </NavLink>
        ))}
        <button onClick={handleLogout}><LogOut size={18} /> Logout</button>
      </aside>
      <section className="dash-main">
        <Outlet />
      </section>
    </div>
  )
}
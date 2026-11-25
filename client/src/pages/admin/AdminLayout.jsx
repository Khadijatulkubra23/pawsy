import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarDays, LayoutDashboard, LogOut, Menu, MessageSquare, PawPrint, Scissors, Settings, Star, Store, Users } from 'lucide-react'
import Logo from '../../components/Logo'
import Avatar from '../../components/Avatar'
import { useAuth } from '../../context/AuthContext'
import './Admin.css'

const items = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/pets', label: 'Pets', icon: PawPrint },
  { to: '/admin/providers', label: 'Providers', icon: Store },
  { to: '/admin/services', label: 'Services', icon: Scissors },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="admin">
      <aside className={`admin-side ${open ? 'open' : ''}`}>
        <Logo />
        <nav>
          {items.map(({ icon: Icon, ...i }) => (
            <NavLink key={i.to} to={i.to} end={i.end}>
              <Icon size={18} /> {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-foot">
          <Link to="/"><ArrowLeft size={18} /> Back to site</Link>
          <button onClick={handleLogout}><LogOut size={18} /> Logout</button>
        </div>
      </aside>

      {open && <div className="admin-scrim" onClick={() => setOpen(false)} />}

      <div className="admin-body">
        <header className="admin-top">
          <button className="admin-burger" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <strong>Admin Dashboard</strong>
          <span className="admin-user">
            <Avatar src={user.avatar} size={32} />
            {user.name.split(' ')[0]}
          </span>
        </header>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
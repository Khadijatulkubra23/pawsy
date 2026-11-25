import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, Heart, LayoutDashboard, LogOut, Search, User } from 'lucide-react'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'
import Avatar from './Avatar'
import SearchModal from './SearchModal'
const links = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const wrap = useRef(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  const isAdmin = user?.role === 'admin'
  const menuItems = user
    ? [
        { to: isAdmin ? '/admin' : '/dashboard', label: isAdmin ? 'Admin Dashboard' : 'Dashboard', icon: LayoutDashboard },
        ...(isAdmin
          ? []
          : [
              { to: '/dashboard/bookings', label: 'My Bookings', icon: CalendarDays },
              { to: '/dashboard/favorites', label: 'Favorites', icon: Heart },
            ]),
        { to: '/dashboard/profile', label: 'Profile', icon: User },
      ]
    : []

  useEffect(() => {
    setOpen(false)
    setMenu(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menu) return
    const onDown = (e) => {
      if (!wrap.current?.contains(e.target)) setMenu(false)
    }
    const onKey = (e) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menu])

  const handleLogout = () => {
    logout()
    setMenu(false)
    setOpen(false)
    navigate('/')
  }

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Logo />

        <ul className="nav-links">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'}>{l.label}</NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button className="icon-btn" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <Search size={20} />
          </button>

          {user ? (
            <div className="profile-wrap" ref={wrap}>
              <button className="profile-btn" aria-expanded={menu} aria-haspopup="menu" onClick={() => setMenu(!menu)}>
                <Avatar src={user.avatar} size={34} />
                {user.name.split(' ')[0]}
                <ChevronDown size={16} className="chev" />
              </button>

              {menu && (
                <div className="profile-menu" role="menu">
                  <div className="menu-head">
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </div>
                  {menuItems.map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} role="menuitem"><Icon size={17} /> {label}</Link>
                  ))}
                  <button role="menuitem" onClick={handleLogout}><LogOut size={17} /> Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="login-link"><User size={18} /> Login</Link>
          )}

          <Link to="/booking" className="btn btn-primary btn-sm">Book a Service</Link>
          <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>
            <span className={open ? 'open' : ''} />
          </button>
        </div>
      </div>

      <nav className={`mobile-menu ${open ? 'open' : ''}`}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'}>{l.label}</NavLink>
        ))}
        {user ? (
          <>
            {menuItems.map(({ to, label }) => <Link key={to} to={to}>{label}</Link>)}
            <button className="mobile-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
        <Link to="/booking" className="btn btn-primary">Book a Service</Link>
      </nav>
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </header>
  )
}
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Search, ChevronDown, Bell, LogIn, UserPlus, Menu, X,
  User, Settings, BookmarkCheck, FileText, LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchVal, setSearchVal] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const profileRef = useRef(null)
  const timeoutRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = [
    { label: 'Jobs', children: [
      { name: 'IT Jobs', to: '/jobs?q=react' },
      { name: 'Sales Jobs', to: '/jobs?q=sales' },
      { name: 'Data Science Jobs', to: '/jobs?q=data+science' },
      { name: 'HR Jobs', to: '/jobs?q=hr' },
      { name: 'Finance Jobs', to: '/jobs?q=finance' },
    ]},
    { label: 'Companies', children: [
      { name: 'Top Companies', to: '/companies' },
      { name: 'MNC Companies', to: '/companies' },
      { name: 'Startup Companies', to: '/companies' },
      { name: 'Reviews & Ratings', to: '/companies' },
    ]},
    { label: 'Services', children: [
      { name: 'Job Alerts', to: '/profile' },
      { name: 'Career Advice', to: '/' },
      { name: 'Skill Assessment', to: '/' },
    ]},
    { label: 'Employers', children: [
      { name: 'Post a Job', to: '/' },
      { name: 'Resume Database', to: '/' },
      { name: 'Hire Freshers', to: '/' },
      { name: 'Talent Solutions', to: '/' },
      { name: 'Pricing Plans', to: '/' },
    ]},
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchVal.trim()) navigate(`/jobs?q=${encodeURIComponent(searchVal.trim())}`)
  }

  const handleDropdownEnter = (label) => {
    clearTimeout(timeoutRef.current)
    setActiveDropdown(label)
  }
  const handleDropdownLeave = () => {
    timeoutRef.current = setTimeout(() => setActiveDropdown(null), 150)
  }

  const handleLogout = async () => {
    await logout()
    setProfileOpen(false)
    navigate('/')
  }

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-brand-navy/95 backdrop-blur-xl border-b border-cyan-500/10 shadow-lg shadow-black/20' : 'bg-brand-navy/80 backdrop-blur-md border-b border-white/5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-1 select-none group">
              <span className="text-xl font-black text-brand-cyan group-hover:text-brand-teal transition-colors">Job</span>
              <span className="text-xl font-black text-white">Vault</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navItems.map(item => (
                <div key={item.label} className="relative"
                     onMouseEnter={() => handleDropdownEnter(item.label)}
                     onMouseLeave={handleDropdownLeave}>
                  <button className="flex items-center gap-1 px-4 py-2 text-sm text-gray-400 hover:text-brand-cyan rounded-lg hover:bg-white/5 transition-all duration-200">
                    {item.label}
                    <ChevronDown size={14} className={`opacity-50 transition-transform duration-200 ${activeDropdown === item.label ? 'rotate-180' : ''}`} />
                  </button>
                  {activeDropdown === item.label && (
                    <div className="absolute top-full left-0 mt-1 w-52 bg-brand-card/95 backdrop-blur-xl border border-cyan-500/10 rounded-xl shadow-2xl shadow-black/40 py-2 z-50 animate-slideDown"
                         onMouseEnter={() => handleDropdownEnter(item.label)}
                         onMouseLeave={handleDropdownLeave}>
                      {item.children.map(child => (
                        <Link key={child.name} to={child.to}
                           className="block px-4 py-2 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} className="hidden lg:flex items-center bg-white/5 border border-white/10 rounded-lg px-3 py-2 gap-2 w-60 focus-within:border-brand-cyan/30 transition-colors">
              <Search size={14} className="text-gray-500" />
              <input type="text" value={searchVal} onChange={e => setSearchVal(e.target.value)}
                     className="flex-1 bg-transparent text-sm text-gray-300 outline-none placeholder-gray-500"
                     placeholder="Search jobs, skills..." />
            </form>

            <div className="hidden md:flex items-center gap-2">
              {isLoggedIn ? (
                <>
                  <Link to="/profile" className="text-sm text-gray-400 hover:text-brand-cyan px-3 py-2 rounded-lg hover:bg-white/5 transition-colors">
                    <Bell size={16} />
                  </Link>
                  <div className="relative" ref={profileRef}>
                    <button onClick={() => setProfileOpen(!profileOpen)}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors">
                      <div className="w-8 h-8 bg-gradient-to-br from-brand-cyan to-brand-blue rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {user?.name?.charAt(0) || 'U'}
                      </div>
                      <ChevronDown size={13} className={`text-gray-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {profileOpen && (
                      <div className="absolute top-full right-0 mt-2 w-56 bg-brand-card/95 backdrop-blur-xl border border-cyan-500/10 rounded-xl shadow-2xl shadow-black/40 py-2 z-50 animate-slideDown">
                        <div className="px-4 py-3 border-b border-white/5">
                          <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                        </div>
                        <Link to="/profile" onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                          <User size={15} /> My Profile
                        </Link>
                        <Link to="/profile" onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                          <FileText size={15} /> My Applications
                        </Link>
                        <Link to="/profile" onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                          <BookmarkCheck size={15} /> Saved Jobs
                        </Link>
                        <div className="border-t border-white/5 mt-1 pt-1">
                          <button onClick={handleLogout}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full text-left transition-colors">
                            <LogOut size={15} /> Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login"
                        className="px-5 py-2 text-sm font-medium text-gray-300 hover:text-white border border-white/10 rounded-full hover:border-white/20 transition-all">
                    Login
                  </Link>
                  <Link to="/register"
                        className="px-5 py-2 text-sm font-medium text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">
                    Register
                  </Link>
                </>
              )}
            </div>

            <button className="md:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                    onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/5 py-4 space-y-1 animate-slideDown">
            <form onSubmit={handleSearch} className="flex items-center bg-white/5 border border-white/10 rounded-lg px-3 py-2 gap-2 mb-3">
              <Search size={16} className="text-gray-500" />
              <input type="text" value={searchVal} onChange={e => setSearchVal(e.target.value)}
                     className="flex-1 bg-transparent text-sm text-gray-300 outline-none placeholder-gray-500" placeholder="Search jobs..." />
            </form>
            {navItems.map(item => (
              <div key={item.label}>
                <p className="px-3 py-2 text-sm font-semibold text-gray-300">{item.label}</p>
                {item.children.map(child => (
                  <Link key={child.name} to={child.to}
                        className="block px-6 py-2 text-sm text-gray-500 hover:text-brand-cyan hover:bg-white/5 rounded-lg transition-colors">
                    {child.name}
                  </Link>
                ))}
              </div>
            ))}
            <div className="flex gap-2 mt-3 pt-3 border-t border-white/5">
              {isLoggedIn ? (
                <>
                  <Link to="/profile" className="flex-1 py-2.5 text-center text-sm font-medium text-brand-cyan border border-brand-cyan/30 rounded-lg">Profile</Link>
                  <button onClick={handleLogout} className="flex-1 py-2.5 text-sm font-medium text-white bg-red-500/80 rounded-lg">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="flex-1 py-2.5 text-center text-sm font-medium text-brand-cyan border border-brand-cyan/30 rounded-lg">Login</Link>
                  <Link to="/register" className="flex-1 py-2.5 text-center text-sm font-medium text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-lg">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

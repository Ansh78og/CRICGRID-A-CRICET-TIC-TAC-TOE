import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ChevronRight } from 'lucide-react'

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <header className="site-header">
      <div className="nav-inner flex items-center justify-between">
        <Link
          className="brand flex items-center"
          to="/"
          aria-label="CRICGRID home"
          onClick={() => setOpen(false)}
        >
          <img
            src="/assets/cricgrid-logo.png"
            alt="CRICGRID"
            className="site-logo"
          />
        </Link>

        <nav
          className={`desktop-nav ${open ? 'is-open' : ''}`}
          aria-label="Main navigation"
        >
          {isHome ? (
            <>
              <a
                href="#how-to-play"
                onClick={() => setOpen(false)}
              >
                How to play
              </a>

              <a
                href="#rules"
                onClick={() => setOpen(false)}
              >
                Game rules
              </a>

              <Link
                to="/about"
                onClick={() => setOpen(false)}
              >
                About us
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/"
                onClick={() => setOpen(false)}
              >
                Home
              </Link>

              <Link
                to="/about"
                onClick={() => setOpen(false)}
              >
                About us
              </Link>
            </>
          )}

          <Link to="/leaderboard" onClick={() => setOpen(false)}>
            Leaderboard
          </Link>

          <Link
            className="nav-play"
            to="/play"
            onClick={() => setOpen(false)}
          >
            <span>Play now</span>
            <ChevronRight size={15} />
          </Link>
        </nav>

        <button
          className="mobile-menu-button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  )
}
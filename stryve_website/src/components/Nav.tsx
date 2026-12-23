import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Wordmark from './brand/Wordmark'

export const LINKS = [
  ['How it works', '/#how'],
  ['Between sets', '/#session'],
  ['Where it fits', '/#fit'],
  ['What we know', '/#evidence'],
  ['Team', '/#team'],
] as const

export default function Nav() {
  const [open, setOpen] = useState(false)
  const { key } = useLocation()
  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  return (
    <header className="nav">
      <Link to="/" className="nav-home" aria-label="PowerThru home">
        <Wordmark />
      </Link>
      <nav id="menu" aria-label="Main" data-open={open || undefined}>
        {LINKS.map(([label, to]) => (
          <Link key={to} to={to}>
            {label}
          </Link>
        ))}
        <Link to="/pilot" className="menu-only">
          Join the pilot
        </Link>
      </nav>
      <Link to="/pilot" className="bar-btn small">
        Join the pilot
      </Link>
      <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  )
}

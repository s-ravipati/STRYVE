import { Link } from 'react-router-dom'
import Wordmark from './brand/Wordmark'
import { LINKS } from './Nav'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <Wordmark light />
        <nav aria-label="Footer">
          {LINKS.map(([label, to]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
          <Link to="/pilot">Join the pilot</Link>
        </nav>
        <p>
          PowerThru is a prototype in development. It is not a medical device, and it has not been shown to detect
          fatigue or predict cramps in real training.
        </p>
      </div>
    </footer>
  )
}

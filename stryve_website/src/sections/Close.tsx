import { Link } from 'react-router-dom'

const STEPS = [
  ['One team, one drill', 'A supervised pilot with a single team, using a drill that repeats and has natural pauses.'],
  ['Log every slip', 'We record each moment the band loses contact, so bad data never passes for good.'],
  ['Compare it honestly', 'Readings go up against how athletes say they feel, and against motion sensors alone.'],
  ['Ask if it helped', 'Did the message make sense? Did it get in the way? Would you wear it again?'],
]

export default function Close() {
  return (
    <section id="pilot" className="close">
      <div className="wrap">
        <h2>Next: one muscle, one team</h2>
        <ol>
          {STEPS.map(([t, d]) => (
            <li key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
        <div className="close-end">
          <p>Nobody will be asked to exercise until they cramp. We want to know what the band can tell us in normal training.</p>
          <Link to="/pilot" className="bar-btn">
            Join the pilot
          </Link>
        </div>
      </div>
    </section>
  )
}

import { lazy, Suspense, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

const CourtScene = lazy(() => import('../three/CourtScene'))

/* Each caption owns a window of the scroll; the camera shots in CourtScene
   are keyed to the same positions. */
const BEATS = [
  {
    from: 0.17,
    to: 0.31,
    title: 'One band, one muscle',
    body: 'PowerThru wraps the calf, the muscle that takes every sprint, jump and landing.',
  },
  {
    from: 0.36,
    to: 0.52,
    title: 'Electrodes read the calf',
    body: 'Small electrodes sit against the skin and pick up the muscle’s electrical activity. The method is called surface electromyography, or sEMG.',
  },
  {
    from: 0.57,
    to: 0.69,
    title: 'Motion sensors add context',
    body: 'A jump can spike the reading because the muscle worked harder, or because the band moved. Tracking the leg’s motion is how we aim to tell the two apart.',
  },
  {
    from: 0.74,
    to: 0.86,
    title: 'Your warm-up sets the baseline',
    body: 'Readings travel to your phone over Bluetooth and are compared with today’s warm-up, not with someone else’s calf.',
  },
]

export default function Court() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)

  useEffect(() => {
    const el = root.current!
    const captions = [...el.querySelectorAll<HTMLElement>('.beat')]
    const hero = el.querySelector<HTMLElement>('.hero-copy')!
    const flood = el.querySelector<HTMLElement>('.flood')!
    const update = () => {
      const r = el.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)))
      progress.current = p
      const out = Math.min(1, Math.max(0, (p - 0.05) / 0.06))
      hero.style.opacity = String(1 - out)
      hero.style.visibility = out === 1 ? 'hidden' : 'visible'
      captions.forEach((c, i) => c.toggleAttribute('data-on', p >= BEATS[i].from && p <= BEATS[i].to))
      // The last stretch fills the frame with the exact blue of the next section.
      flood.style.opacity = String(Math.min(1, Math.max(0, (p - 0.965) / 0.03)))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <section ref={root} className="court" aria-label="Introduction">
      <div id="how" className="court-anchor" />
      <div className="court-stage">
        <Suspense fallback={null}>
          <CourtScene progress={progress} />
        </Suspense>
        <div className="flood" />
        <div className="hero-copy">
          <h1>What a watch can’t tell you</h1>
          <p>
            Your heart rate says you worked hard. It doesn’t say how your calf is holding up. PowerThru is a calf band
            and app being built to tell you, between sets.
          </p>
          <div className="actions">
            <Link to="/pilot" className="bar-btn white">
              Join the pilot
            </Link>
            <a href="#session" className="text-link">
              Try a sample session
            </a>
          </div>
        </div>
        {BEATS.map((b) => (
          <div className="beat" key={b.title}>
            <h2>{b.title}</h2>
            <p>{b.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

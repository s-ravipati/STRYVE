import { useEffect, useRef, useState } from 'react'

/* An illustration of the intended experience, not recorded data. `calf` is
   signal size relative to warm-up; pace barely moves on purpose. */
const SETS = [
  { calf: 1.04, pace: 0.98, note: 'Close to your warm-up. Nothing to report.' },
  { calf: 1.1, pace: 1.0, note: 'Close to your warm-up. Nothing to report.' },
  { calf: 1.24, pace: 0.99, note: 'Your calf signal is starting to move away from warm-up.' },
  { calf: 1.45, pace: 1.0, note: 'Your calf signal is up from warm-up, at the same pace.' },
  { calf: 1.7, pace: 0.97, note: 'Your calf signal is well up from warm-up, and your pace has barely changed.' },
  { calf: 1.95, pace: 0.96, note: 'This is the furthest from warm-up you’ve been today. How does it feel?' },
]
const SLOTS = SETS.length + 1 // warm-up first
const SLIP = 3

/** Deterministic noise so the trace doesn't reshuffle on every redraw. */
const noise = (i: number) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return (s - Math.floor(s)) * 2 - 1
}

function draw(cv: HTMLCanvasElement, active: number, slipped: boolean, reveal: number) {
  const w = cv.clientWidth
  const h = cv.clientHeight
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
  }
  const g = cv.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)
  const slot = w / SLOTS
  const mid = h / 2
  const unit = h * 0.235
  const step = w < 600 ? 1.5 : 2

  // warm-up level, carried across the whole session
  g.strokeStyle = 'rgba(255,255,255,.55)'
  g.lineWidth = 1
  g.setLineDash([5, 6])
  for (const s of [-1, 1]) {
    g.beginPath()
    g.moveTo(0, mid + s * unit)
    g.lineTo(w, mid + s * unit)
    g.stroke()
  }
  g.setLineDash([])

  g.lineJoin = 'round'
  for (let k = 0; k < SLOTS; k++) {
    const x0 = k * slot
    const lost = slipped && k - 1 === SLIP
    g.strokeStyle = k - 1 === active ? '#fff' : 'rgba(255,255,255,.55)'
    g.lineWidth = (k - 1 === active ? 1.5 : 1) * (w < 600 ? 1.2 : 1.6)
    g.beginPath()
    for (let x = 0; x <= slot; x += step) {
      if ((x0 + x) / w > reveal) break
      const u = x / slot
      if (lost && u > 0.42) break
      const burst = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.1) / 0.78)))), 0.55)
      const strides = 0.62 + 0.38 * Math.abs(Math.sin(u * Math.PI * (k === 0 ? 5 : 9)))
      const level = k === 0 ? 1 : SETS[k - 1].calf
      const n = noise(k * 4000 + Math.round(x / step))
      const y = mid + n * unit * (0.05 + burst * strides * level * 0.97)
      if (x === 0) g.moveTo(x0 + x, y)
      else g.lineTo(x0 + x, y)
    }
    g.stroke()
  }
}

export default function Session() {
  const [active, setActive] = useState(4)
  const [slipped, setSlipped] = useState(false)
  const cv = useRef<HTMLCanvasElement>(null)
  const reveal = useRef(0)
  const latest = useRef({ active, slipped })
  latest.current = { active, slipped }

  useEffect(() => {
    if (cv.current) draw(cv.current, active, slipped, reveal.current)
  }, [active, slipped])

  // The trace is recorded once, left to right, the first time it is seen.
  useEffect(() => {
    const el = cv.current!
    let raf = 0
    const paint = () => draw(el, latest.current.active, latest.current.slipped, reveal.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) reveal.current = 1
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const tick = (t: number) => {
          reveal.current = Math.max(reveal.current, Math.min(1, (t - t0) / 2200))
          paint()
          if (reveal.current < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    const ro = new ResizeObserver(paint)
    ro.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [])

  const lost = slipped && active === SLIP
  const set = SETS[active]

  return (
    <section id="session" className="session">
      <div className="wrap session-head">
        <h2>Same pace. Different calf.</h2>
        <p>
          Here’s a shuttle-run session the way we want PowerThru to show it. Pick a set and compare what a watch sees
          with what the calf is doing.
        </p>
      </div>

      <div className="strip">
        <canvas ref={cv} role="img" aria-label="Sample calf signal. It stays at warm-up level for the first two sets, then grows with every set that follows." />
        {slipped && (
          <div className="gap" style={{ left: `${((SLIP + 1.42) / SLOTS) * 100}%`, width: `${(0.58 / SLOTS) * 100}%` }}>
            <span>No contact</span>
          </div>
        )}
        <div className="slots" role="group" aria-label="Choose a set">
          <span className="slot-warm">Warm-up</span>
          {SETS.map((_, i) => (
            <button key={i} aria-pressed={active === i} onClick={() => setActive(i)}>
              <span className="wide">Set </span>
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="wrap readout">
        <dl>
          <div>
            <dt>Your watch says</dt>
            <dd>Pace steady</dd>
            <dd className="meter" aria-hidden>
              <i style={{ width: `${set.pace * 50}%` }} />
            </dd>
          </div>
          <div>
            <dt>Your calf says</dt>
            <dd>{lost ? 'No reading' : `${set.calf.toFixed(1)} times warm-up`}</dd>
            <dd className="meter" aria-hidden>
              <i style={{ width: lost ? 0 : `${set.calf * 50}%` }} />
            </dd>
          </div>
        </dl>
        <div className="phone" aria-live="polite">
          <p className="phone-top">After set {active + 1}</p>
          <p className="phone-msg">
            {lost ? 'The band slipped halfway through, so there’s no reading for this set. Tighten it before the next one.' : set.note}
          </p>
        </div>
        <div className="slip">
          <button
            className="bar-btn white"
            aria-pressed={slipped}
            onClick={() => {
              setSlipped(!slipped)
              setActive(SLIP)
            }}
          >
            {slipped ? 'Refit the band' : 'Make the band slip'}
          </button>
          <p>When the signal can’t be trusted, PowerThru should say so. A missing reading beats a false alarm.</p>
        </div>
      </div>
      <p className="wrap fine">Illustration of the feature we’re aiming for. These numbers are made up, not recorded from an athlete.</p>
    </section>
  )
}

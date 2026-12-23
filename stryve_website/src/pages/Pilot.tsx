import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PILOT, TARGET_PRICE } from '../config'

const ROLES = {
  Athlete: 'What sport and drill makes your calves feel heaviest?',
  Coach: 'What team do you coach, and what drill do you repeat most?',
  Parent: 'What would a band like this need to do for you to buy one?',
} as const
type Role = keyof typeof ROLES
type Status = 'idle' | 'sending' | 'sent' | 'mail' | 'offline' | 'failed'

const MESSAGE: Record<Exclude<Status, 'idle' | 'sending'>, string> = {
  sent: 'You’re on the list. We’ll write to you before the pilot starts.',
  mail: 'Your email app should be open with everything filled in. Press send there to finish.',
  offline: 'Sign-ups aren’t open yet, so nothing was sent. Please check back soon.',
  failed: 'That didn’t go through, and your answers are still here. Check your connection and try again.',
}

export default function Pilot() {
  const [role, setRole] = useState<Role>('Athlete')
  const [status, setStatus] = useState<Status>('idle')
  const note = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    document.title = 'Join the PowerThru pilot'
  }, [])
  useEffect(() => {
    if (status !== 'idle' && status !== 'sending') note.current?.focus()
  }, [status])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (PILOT.endpoint) {
      setStatus('sending')
      try {
        const r = await fetch(PILOT.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        })
        setStatus(r.ok ? 'sent' : 'failed')
      } catch {
        setStatus('failed')
      }
    } else if (PILOT.email) {
      const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n')
      window.location.href = `mailto:${PILOT.email}?subject=${encodeURIComponent('PowerThru pilot')}&body=${encodeURIComponent(body)}`
      setStatus('mail')
    } else {
      setStatus('offline')
    }
  }

  return (
    <div className="pilot">
      <div className="pilot-pitch">
        <h1>Help us test it</h1>
        <p>
          We’re starting with high school athletes who sprint and jump on repeat, basketball players first. You’d wear the
          calf band in normal practice and tell us whether it was any use.
        </p>
        <dl>
          <div>
            <dt>Price</dt>
            <dd>
              We’re aiming for {TARGET_PRICE} a band. That isn’t final, and there’s nothing to pay here.
            </dd>
          </div>
          <div>
            <dt>Safety</dt>
            <dd>Sessions are supervised, with permission in place first. Nobody is pushed until they cramp.</dd>
          </div>
        </dl>
      </div>

      <form onSubmit={submit}>
        <fieldset>
          <legend>I’m a…</legend>
          <div className="roles">
            {(Object.keys(ROLES) as Role[]).map((r) => (
              <label key={r}>
                <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="field">
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label className="field">
          Email
          <input name="email" type="email" autoComplete="email" required />
          {role === 'Athlete' && <small>Under 18? Use a parent or guardian’s email.</small>}
        </label>
        <label className="field">
          {ROLES[role]}
          <textarea name="answer" rows={3} />
        </label>
        <fieldset>
          <legend>If it worked well, would you buy one at {TARGET_PRICE}?</legend>
          <div className="roles">
            {['Yes', 'Maybe', 'No'].map((v) => (
              <label key={v}>
                <input type="radio" name="wouldBuy" value={v} required />
                <span>{v}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button className="bar-btn" disabled={status === 'sending'}>
          {status === 'sending' ? 'Joining…' : 'Join the pilot'}
        </button>
        {status !== 'idle' && status !== 'sending' && (
          <p className="form-note" data-kind={status} role="status" tabIndex={-1} ref={note}>
            {MESSAGE[status]}
          </p>
        )}
      </form>
    </div>
  )
}

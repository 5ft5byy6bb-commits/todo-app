import { useState, type FormEvent, type ReactNode } from 'react'
import { PASSWORD_HASH, UNLOCK_KEY, sha256 } from '../password'

/** Shows a password screen until the right password is entered once on this device. */
export default function PasswordGate({ children }: { children: ReactNode }) {
  // The stored value is the hash itself, so changing the password locks every device again.
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(UNLOCK_KEY) === PASSWORD_HASH)
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [checking, setChecking] = useState(false)

  if (unlocked) return <>{children}</>

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!password || checking) return
    setChecking(true)
    const ok = (await sha256(password)) === PASSWORD_HASH
    setChecking(false)
    if (ok) {
      localStorage.setItem(UNLOCK_KEY, PASSWORD_HASH)
      setUnlocked(true)
    } else {
      setError(true)
      setAttempt((n) => n + 1) // restarts the shake animation
      setPassword('')
    }
  }

  return (
    <div className="gate">
      <form key={attempt} className={`gate-card ${error ? 'has-error' : ''}`} onSubmit={handleSubmit}>
        <span className="brand-mark gate-mark" aria-hidden="true">✓</span>
        <h1 className="gate-title">Todo</h1>
        <p className="gate-sub">This app is private. Enter the password to continue.</p>
        <input
          className="gate-input"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setError(false)
          }}
          placeholder="Password"
          aria-label="Password"
          aria-invalid={error}
          autoComplete="current-password"
          autoFocus
        />
        <p className="gate-error" role="alert">{error ? 'Wrong password, try again.' : ' '}</p>
        <button className="btn btn-primary gate-btn" type="submit" disabled={!password || checking}>
          Unlock
        </button>
      </form>
    </div>
  )
}

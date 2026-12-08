import { useState, type FormEvent, type ReactNode } from 'react'
import { OLD_UNLOCK_KEY, PASSWORD_HASHES, PASSWORD_LOCK_ENABLED, sha256 } from '../password'

// Devices unlocked by an older version shouldn't skip the password anymore.
localStorage.removeItem(OLD_UNLOCK_KEY)

/**
 * Shows a password screen every time the app is opened or reloaded.
 * The unlock is kept only in memory, never saved on the device.
 */
export default function PasswordGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [checking, setChecking] = useState(false)

  if (unlocked || !PASSWORD_LOCK_ENABLED) return <>{children}</>

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!password || checking) return
    setChecking(true)
    const ok = PASSWORD_HASHES.includes(await sha256(password))
    setChecking(false)
    if (ok) {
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
        <h1 className="gate-title wordmark">Todo<span className="wordmark-dot">.</span></h1>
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

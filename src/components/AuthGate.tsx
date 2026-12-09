import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../supabase'

type Mode = 'signin' | 'signup'

/** Shows a sign-in / sign-up screen until someone is logged in, then renders the app for that user. */
export default function AuthGate({ children }: { children: (userId: string) => ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <div className="gate" aria-busy="true" />
  if (!session) return <AuthForm />
  // Keyed by user, so switching accounts starts from a clean state.
  return <div key={session.user.id} style={{ display: 'contents' }}>{children(session.user.id)}</div>
}

function AuthForm() {
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email || !password || busy) return
    setBusy(true)
    setError('')
    setInfo('')
    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) fail(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL },
      })
      if (error) fail(error.message)
      else if (!data.session) {
        setInfo('Almost done! Check your inbox and click the link to confirm your account.')
        setMode('signin')
      }
    }
    setBusy(false)
  }

  function fail(message: string) {
    setError(/fetch/i.test(message) ? "Couldn't reach the server. Check your connection." : message)
    setAttempt((n) => n + 1) // restarts the shake animation
  }

  const signup = mode === 'signup'

  return (
    <div className="gate">
      <form key={attempt} className={`gate-card ${error ? 'has-error' : ''}`} onSubmit={handleSubmit}>
        <h1 className="gate-title wordmark">Todo<span className="wordmark-dot">.</span></h1>
        <p className="gate-sub">{signup ? 'Create your account to get your own list.' : 'Sign in to see your tasks.'}</p>
        <input
          className="gate-input auth-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          autoComplete="email"
          autoFocus
        />
        <input
          className="gate-input auth-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={signup ? 'Password (at least 6 characters)' : 'Password'}
          aria-label="Password"
          autoComplete={signup ? 'new-password' : 'current-password'}
          minLength={6}
        />
        <p className={error ? 'gate-error' : 'gate-error auth-info'} role="alert">{error || info || ' '}</p>
        <button className="btn btn-primary gate-btn" type="submit" disabled={!email || !password || busy}>
          {signup ? 'Create account' : 'Sign in'}
        </button>
        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setMode(signup ? 'signin' : 'signup')
            setError('')
          }}
        >
          {signup ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  )
}

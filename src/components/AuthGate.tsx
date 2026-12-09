import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { AccountContext, type Account } from '../context/useAccount'
import { setRememberMe, supabase, wantsRememberMe } from '../supabase'
import { Eye, EyeOff } from './Icons'

type Mode = 'signin' | 'signup'

/** Shows a sign-in / sign-up screen until someone is logged in, then renders the app for that user. */
export default function AuthGate({ children }: { children: (userId: string) => ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // The saved session can hold an outdated role, so ask the server for the current one.
  const [freshUser, setFreshUser] = useState<User | null>(null)
  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return
    supabase.auth.getUser().then(({ data }) => data.user?.id === userId && setFreshUser(data.user))
  }, [userId])

  if (session === undefined) return <div className="gate" aria-busy="true" />
  if (!session) return <AuthForm />
  const user = freshUser?.id === session.user.id ? freshUser : session.user
  const account: Account = {
    username: user.user_metadata?.username ?? user.email ?? '',
    isAdmin: user.app_metadata?.role === 'admin',
  }
  // Keyed by user, so switching accounts starts from a clean state.
  return (
    <AccountContext.Provider value={account}>
      <div key={session.user.id} style={{ display: 'contents' }}>{children(session.user.id)}</div>
    </AccountContext.Provider>
  )
}

/** Accounts use a username; Supabase needs an email, so each username maps to a placeholder address. */
const EMAIL_DOMAIN = 'users.todo-app.example.com'
const usernameToEmail = (username: string) => `${username.trim().toLowerCase()}@${EMAIL_DOMAIN}`

/** The invite code from a link like ...?invite=CODE, if the page was opened with one. */
function inviteFromUrl() {
  return new URLSearchParams(window.location.search).get('invite')
}

function clearInviteFromUrl() {
  const url = new URL(window.location.href)
  url.searchParams.delete('invite')
  window.history.replaceState(null, '', url)
}

function AuthForm() {
  const [invite] = useState(inviteFromUrl)
  const [mode, setMode] = useState<Mode>(invite ? 'signup' : 'signin')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(wantsRememberMe)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!username || !password || busy) return
    setBusy(true)
    setError('')
    if (mode === 'signup') {
      const { data, error } = await supabase.functions.invoke('register', {
        body: { invite, username, password },
      })
      if (error) {
        // The function answers with { error } for things like a taken username.
        const body = await (error as { context?: Response }).context?.json?.().catch(() => null)
        fail(body?.error ?? error.message)
        setBusy(false)
        return
      }
      if (!data?.ok) {
        fail('Something went wrong. Try again.')
        setBusy(false)
        return
      }
    }
    setRememberMe(remember)
    const { error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(username), password })
    if (error) fail(error.message === 'Invalid login credentials' ? 'Wrong username or password.' : error.message)
    else clearInviteFromUrl()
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
        <p className="gate-sub">
          {signup ? "You've been invited! Pick a username and password." : 'Sign in to see your tasks.'}
        </p>
        <input
          className="gate-input auth-input"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          aria-label="Username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={20}
          autoFocus
        />
        <div className="password-field">
          <input
            className="gate-input auth-input"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={signup ? 'Password (at least 8 characters)' : 'Password'}
            aria-label="Password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <label className="remember-me">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Remember me</span>
        </label>
        <p className="gate-error" role="alert">{error || ' '}</p>
        <button className="btn btn-primary gate-btn" type="submit" disabled={!username || !password || busy}>
          {signup ? 'Create account' : 'Sign in'}
        </button>
        {invite && (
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
        )}
      </form>
    </div>
  )
}

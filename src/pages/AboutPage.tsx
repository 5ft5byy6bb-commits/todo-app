import { Lock } from '../components/Icons'
import { useAccount } from '../context/useAccount'
import { signOut } from '../supabase'
import { useT } from '../i18n'

export default function AboutPage() {
  const { username, isAdmin } = useAccount()
  const t = useT()

  return (
    <section className="page">
      <header className="day-header">
        <div>
          <div className="eyebrow">{t.about.eyebrow}</div>
          <h1>Todo</h1>
        </div>
      </header>
      <div className="card prose">
        <p>{t.about.intro}</p>
        <p>
          {t.about.moving[0]} <strong>{t.todo.nextDay}</strong> {t.about.moving[1]}
        </p>
        <p>{t.about.built}</p>
      </div>
      <div className="card lock-card">
        <div>
          <p className="lock-title">{t.about.signedIn}</p>
          <p className="hint">{username}{isAdmin && ` · ${t.about.admin}`}</p>
        </div>
        <button className="btn btn-soft" onClick={signOut}>
          <Lock />
          {t.about.signOut}
        </button>
      </div>
    </section>
  )
}

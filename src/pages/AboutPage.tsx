import { useEffect, useState } from 'react'
import { Lock } from '../components/Icons'
import { supabase } from '../supabase'

export default function AboutPage() {
  const [username, setEmail] = useState('')
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.user_metadata.username ?? data.user?.email ?? ''))
  }, [])

  return (
    <section className="page">
      <header className="day-header">
        <div>
          <div className="eyebrow">About</div>
          <h1>Todo</h1>
        </div>
      </header>
      <div className="card prose">
        <p>Plan your tasks day by day. Pick a day in the calendar to see and add its tasks.</p>
        <p>
          Didn't finish something? Use <strong>Next day</strong> on a task, or push all open tasks
          at once from the bottom of a day. Unfinished tasks from earlier days show up as overdue
          on today.
        </p>
        <p>
          Built with React, TypeScript, Vite and React Router. Your tasks are saved to your account,
          so they're the same on every device you sign in on.
        </p>
      </div>
      <div className="card lock-card">
        <div>
          <p className="lock-title">Signed in</p>
          <p className="hint">{username || ' '}</p>
        </div>
        <button className="btn btn-soft" onClick={() => supabase.auth.signOut()}>
          <Lock />
          Sign out
        </button>
      </div>
    </section>
  )
}

import { Lock } from '../components/Icons'
import { PASSWORD_LOCK_ENABLED, lockApp } from '../password'

export default function AboutPage() {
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
        <p>Built with React, TypeScript, Vite and React Router. Tasks are saved in your browser.</p>
      </div>
      {PASSWORD_LOCK_ENABLED && (
        <div className="card lock-card">
          <div>
            <p className="lock-title">Lock now</p>
            <p className="hint">
              The app asks for the password every time it's opened or reloaded. Lock it right away
              here. Your tasks stay saved.
            </p>
          </div>
          <button className="btn btn-soft" onClick={lockApp}>
            <Lock />
            Lock app
          </button>
        </div>
      )}
    </section>
  )
}

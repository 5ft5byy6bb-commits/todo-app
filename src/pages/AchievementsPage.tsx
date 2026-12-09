import {
  ACHIEVEMENT_TEST_MODE,
  ACHIEVEMENTS,
  STREAK_ACHIEVEMENTS, currentStreak, type Achievement, type AchievementGroup } from '../achievements'
import { useTodos } from '../context/useTodos'
import { useAccount } from '../context/useAccount'

const GROUPS: { id: AchievementGroup; title: string; subtitle: string }[] = [
  { id: 'basics', title: 'Getting started', subtitle: 'Your first steps' },
  { id: 'milestones', title: 'Milestones', subtitle: 'Tasks completed in total' },
  { id: 'streaks', title: 'Streaks', subtitle: 'Finish every task of a day, several days in a row' },
]

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

export default function AchievementsPage() {
  const { todos, achievements, unlockAchievement, resetAchievements } = useTodos()
  const { unlocked, completedCount, bestStreak } = achievements
  // Test mode is for admins only; regular users have to earn their achievements.
  const { isAdmin } = useAccount()
  const testMode = ACHIEVEMENT_TEST_MODE && isAdmin

  const streak = currentStreak(todos)
  const best = Math.max(bestStreak, streak)
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length
  const nextStreak = STREAK_ACHIEVEMENTS.find((a) => a.target! > streak)

  function progressOf(a: Achievement) {
    if (a.group === 'milestones') return completedCount
    if (a.group === 'streaks') return best
    return 0
  }

  return (
    <section className="page">
      <header className="day-header">
        <div>
          <div className="eyebrow">Your progress</div>
          <h1>Achievements</h1>
        </div>
      </header>

      {testMode && (
        <div className="test-banner">
          <span>
            <strong>Test mode (admin only):</strong> click a greyed-out achievement to unlock it.
          </span>
          <button className="btn btn-soft" onClick={resetAchievements} disabled={unlockedCount === 0}>
            Reset all
          </button>
        </div>
      )}

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-value">{days(streak)}</span>
          <span className="stat-label">Current streak</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{days(best)}</span>
          <span className="stat-label">Best streak</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{completedCount.toLocaleString('en-US')}</span>
          <span className="stat-label">Tasks completed</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">
            {unlockedCount}/{ACHIEVEMENTS.length}
          </span>
          <span className="stat-label">Unlocked</span>
        </div>
      </div>

      {nextStreak && (
        <div className="progress-card">
          <div className="progress-text">
            Next streak: <strong>{nextStreak.title}</strong>
            <span className="progress-pct">
              {streak}/{nextStreak.target}
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ transform: `scaleX(${streak / nextStreak.target!})` }} />
          </div>
          <p className="hint">
            {days(nextStreak.target! - streak)} to go. Finish all of today's tasks to{' '}
            {streak ? 'keep the streak going' : 'start a streak'}.
          </p>
        </div>
      )}

      {GROUPS.map((g) => (
        <div key={g.id} className="achievement-group">
          <div className="group-head">
            <h2>{g.title}</h2>
            <span className="hint">{g.subtitle}</span>
          </div>
          <div className="achievement-grid">
            {ACHIEVEMENTS.filter((a) => a.group === g.id).map((a) => {
              const at = unlocked[a.id]
              const value = progressOf(a)
              const clickable = testMode && !at
              return (
                <div
                  key={a.id}
                  className={`achievement ${at ? 'is-unlocked' : 'is-locked'} ${clickable ? 'is-clickable' : ''}`}
                  {...(clickable && {
                    role: 'button',
                    tabIndex: 0,
                    title: 'Test mode: click to unlock',
                    onClick: () => unlockAchievement(a.id),
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        unlockAchievement(a.id)
                      }
                    },
                  })}
                >
                  <span className="achievement-icon" aria-hidden="true">{a.icon}</span>
                  <div className="achievement-body">
                    <span className="achievement-title">{a.title}</span>
                    <span className="achievement-desc">{a.description}</span>
                    {at ? (
                      <span className="achievement-meta">
                        Unlocked {new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    ) : a.target ? (
                      <span className="achievement-meta">
                        <span className="mini-track">
                          <span style={{ transform: `scaleX(${Math.min(value / a.target, 1)})` }} />
                        </span>
                        {Math.min(value, a.target)}/{a.target}
                      </span>
                    ) : (
                      <span className="achievement-meta">Locked</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </section>
  )
}

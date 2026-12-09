import {
  ACHIEVEMENT_TEST_MODE,
  ACHIEVEMENTS,
  STREAK_ACHIEVEMENTS, currentStreak, type Achievement, type AchievementGroup } from '../achievements'
import { useTodos } from '../context/useTodos'
import { useAccount } from '../context/useAccount'
import { locale, useT } from '../i18n'

const GROUPS: AchievementGroup[] = ['basics', 'milestones', 'streaks']

export default function AchievementsPage() {
  const { todos, achievements, unlockAchievement, resetAchievements } = useTodos()
  const { unlocked, completedCount, bestStreak } = achievements
  const tr = useT()
  const t = tr.achievementsPage
  const days = t.days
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
          <div className="eyebrow">{t.eyebrow}</div>
          <h1>{t.title}</h1>
        </div>
      </header>

      {testMode && (
        <div className="test-banner">
          <span>
            <strong>{t.testMode}</strong> {t.testText}
          </span>
          <button className="btn btn-soft" onClick={resetAchievements} disabled={unlockedCount === 0}>
            {t.resetAll}
          </button>
        </div>
      )}

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-value">{days(streak)}</span>
          <span className="stat-label">{t.currentStreak}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{days(best)}</span>
          <span className="stat-label">{t.bestStreak}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{completedCount.toLocaleString(locale())}</span>
          <span className="stat-label">{t.tasksCompleted}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">
            {unlockedCount}/{ACHIEVEMENTS.length}
          </span>
          <span className="stat-label">{t.unlocked}</span>
        </div>
      </div>

      {nextStreak && (
        <div className="progress-card">
          <div className="progress-text">
            {t.nextStreak} <strong>{tr.achievement(nextStreak).title}</strong>
            <span className="progress-pct">
              {streak}/{nextStreak.target}
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ transform: `scaleX(${streak / nextStreak.target!})` }} />
          </div>
          <p className="hint">
            {t.toGo(days(nextStreak.target! - streak), streak > 0)}
          </p>
        </div>
      )}

      {GROUPS.map((g) => (
        <div key={g} className="achievement-group">
          <div className="group-head">
            <h2>{t.groups[g][0]}</h2>
            <span className="hint">{t.groups[g][1]}</span>
          </div>
          <div className="achievement-grid">
            {ACHIEVEMENTS.filter((a) => a.group === g).map((a) => {
              const at = unlocked[a.id]
              const value = progressOf(a)
              const clickable = testMode && !at
              const text = tr.achievement(a)
              return (
                <div
                  key={a.id}
                  className={`achievement ${at ? 'is-unlocked' : 'is-locked'} ${clickable ? 'is-clickable' : ''}`}
                  {...(clickable && {
                    role: 'button',
                    tabIndex: 0,
                    title: t.testClick,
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
                    <span className="achievement-title">{text.title}</span>
                    <span className="achievement-desc">{text.description}</span>
                    {at ? (
                      <span className="achievement-meta">
                        {t.unlockedOn(new Date(at).toLocaleDateString(locale(), { month: 'short', day: 'numeric', year: 'numeric' }))}
                      </span>
                    ) : a.target ? (
                      <span className="achievement-meta">
                        <span className="mini-track">
                          <span style={{ transform: `scaleX(${Math.min(value / a.target, 1)})` }} />
                        </span>
                        {Math.min(value, a.target)}/{a.target}
                      </span>
                    ) : (
                      <span className="achievement-meta">{t.locked}</span>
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

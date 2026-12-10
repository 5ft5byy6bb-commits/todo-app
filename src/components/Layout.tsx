import { useEffect, useState } from 'react'
import { NavLink, Outlet, useMatch } from 'react-router-dom'
import { fromKey, isValidKey, todayKey } from '../dates'
import { useTodos } from '../context/useTodos'
import { currentStreak } from '../achievements'
import AchievementToasts from './AchievementToasts'
import Calendar from './Calendar'
import StreakCelebration from './StreakCelebration'
import { BookOpen, CalendarIcon, GraduationCap, CheckCircle, Circle, Flame, Info, ListIcon, LogOut, Sun, Trophy } from './Icons'
import { signOut } from '../supabase'
import { locale, useT } from '../i18n'
import LanguageSwitch from './LanguageSwitch'
import Mascot from './Mascot'

export default function Layout() {
  const { todos } = useTodos()
  const t = useT().nav
  const today = todayKey()
  const match = useMatch('/day/:date')
  const selected = isValidKey(match?.params.date) ? match.params.date : null
  const [calendarOpen, setCalendarOpen] = useState(false)

  // Redraw when the tab comes back into view, so "Today" moves on after midnight.
  const [, setWakeups] = useState(0)
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && setWakeups((n) => n + 1)
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  useEffect(() => {
    if (!calendarOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setCalendarOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [calendarOpen])

  const open = todos.filter((t) => !t.completed).length
  const todayOpen = todos.filter((t) => t.date === today && !t.completed).length

  const streak = currentStreak(todos)

  const links = [
    { to: `/day/${today}`, label: t.today, short: t.today, count: todayOpen, icon: <Sun /> },
    { to: '/all', label: t.allTasks, short: t.all, count: todos.length, icon: <ListIcon /> },
    { to: '/active', label: t.open, short: t.open, count: open, icon: <Circle /> },
    { to: '/completed', label: t.completed, short: t.done, count: todos.length - open, icon: <CheckCircle /> },
    { to: '/achievements', label: t.achievements, short: t.achievements, count: 0, icon: <Trophy /> },
    { to: '/study', label: t.studyGuides, short: t.studyGuides, count: 0, icon: <GraduationCap /> },
  ]

  // The mobile tab bar swaps "All tasks" for the Info guide.
  const tabLinks = [
    { to: `/day/${today}`, short: t.today, count: todayOpen, icon: <Sun /> },
    { to: '/guide', short: t.info, count: 0, icon: <BookOpen /> },
    { to: '/active', short: t.open, count: open, icon: <Circle /> },
    { to: '/completed', short: t.done, count: todos.length - open, icon: <CheckCircle /> },
    { to: '/achievements', short: t.achievements, count: 0, icon: <Trophy /> },
  ]

  const streakBadge = (
    <NavLink
      to="/achievements"
      className={`streak-badge ${streak ? '' : 'is-zero'}`}
      title={t.streak(streak)}
    >
      <Flame />
      <span>{streak}</span>
    </NavLink>
  )

  const calendarKey = selected?.slice(0, 7) ?? 'default'
  const shownDate = fromKey(selected ?? today).toLocaleDateString(locale(), { month: 'short', day: 'numeric' })

  return (
    <div className="shell">
      {/* ---------- Desktop sidebar ---------- */}
      <aside className="sidebar">
        <div className="brand">
          <span className="wordmark">Todo<span className="wordmark-dot">.</span></span>
          {streakBadge}
        </div>

        {/* Remount when the selected month changes so the grid follows the selection. */}
        <Calendar key={calendarKey} selected={selected} />

        <nav className="nav" aria-label={t.main}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="nav-link">
              {l.icon}
              <span className="nav-label">{l.label}</span>
              {l.count > 0 && <span className="nav-count">{l.count}</span>}
            </NavLink>
          ))}
        </nav>

        <nav className="nav nav-bottom" aria-label={t.secondary}>
          <NavLink to="/guide" className="nav-link">
            <BookOpen />
            <span className="nav-label">{t.info}</span>
          </NavLink>
          <NavLink to="/about" className="nav-link">
            <Info />
            <span className="nav-label">{t.about}</span>
          </NavLink>
          <LanguageSwitch variant="nav" />
          <button type="button" className="nav-link nav-button" onClick={signOut}>
            <LogOut />
            <span className="nav-label">{t.logOut}</span>
          </button>
        </nav>
      </aside>

      {/* ---------- Mobile top bar ---------- */}
      <header className="mobile-bar">
        <NavLink to="/about" className="brand" aria-label={t.about}>
          <span className="wordmark">Todo<span className="wordmark-dot">.</span></span>
        </NavLink>
        {streakBadge}
        <button
          className={`cal-toggle ${calendarOpen ? 'is-open' : ''}`}
          onClick={() => setCalendarOpen((o) => !o)}
          aria-expanded={calendarOpen}
          aria-label={t.openCalendar}
        >
          <CalendarIcon />
          {shownDate}
        </button>
        <NavLink to="/study" className="icon-round" aria-label={t.studyGuides} title={t.studyGuides}>
          <GraduationCap size={18} />
        </NavLink>
        <LanguageSwitch variant="round" />
        <button type="button" className="icon-round" onClick={signOut} aria-label={t.logOut} title={t.logOut}>
          <LogOut size={18} />
        </button>
      </header>

      {calendarOpen && (
        <>
          <div className="mobile-backdrop" onClick={() => setCalendarOpen(false)} />
          <div className="mobile-cal">
            <Calendar key={calendarKey} selected={selected} onPick={() => setCalendarOpen(false)} />
          </div>
        </>
      )}

      <main className="content">
        <Outlet />
      </main>

      <AchievementToasts />
      <StreakCelebration />
      <Mascot />

      {/* ---------- Mobile bottom tab bar ---------- */}
      <nav className="tabbar" aria-label={t.main}>
        {tabLinks.map((l) => (
          <NavLink key={l.to} to={l.to} className="tab" onClick={() => setCalendarOpen(false)}>
            <span className="tab-icon">
              {l.icon}
              {l.count > 0 && <span className="tab-badge">{l.count > 99 ? '99+' : l.count}</span>}
            </span>
            <span>{l.short}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

import { NavLink, Outlet, useMatch } from 'react-router-dom'
import { isValidKey, todayKey } from '../dates'
import { useTodos } from '../context/useTodos'
import Calendar from './Calendar'
import { CheckCircle, Circle, Info, ListIcon, Sun } from './Icons'

export default function Layout() {
  const { todos } = useTodos()
  const today = todayKey()
  const match = useMatch('/day/:date')
  const selected = isValidKey(match?.params.date) ? match.params.date : null

  const open = todos.filter((t) => !t.completed).length
  const todayOpen = todos.filter((t) => t.date === today && !t.completed).length

  const links = [
    { to: `/day/${today}`, label: 'Today', count: todayOpen, icon: <Sun /> },
    { to: '/all', label: 'All tasks', count: todos.length, icon: <ListIcon /> },
    { to: '/active', label: 'Open', count: open, icon: <Circle /> },
    { to: '/completed', label: 'Completed', count: todos.length - open, icon: <CheckCircle /> },
  ]

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">✓</span>
          <span>Todo</span>
        </div>

        {/* Remount when the selected month changes so the grid follows the selection. */}
        <Calendar key={selected?.slice(0, 7) ?? 'default'} selected={selected} />

        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="nav-link">
              {l.icon}
              <span className="nav-label">{l.label}</span>
              {l.count > 0 && <span className="nav-count">{l.count}</span>}
            </NavLink>
          ))}
        </nav>

        <nav className="nav nav-bottom" aria-label="Secondary">
          <NavLink to="/about" className="nav-link">
            <Info />
            <span className="nav-label">About</span>
          </NavLink>
        </nav>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

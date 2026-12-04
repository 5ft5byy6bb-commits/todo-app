import { Link } from 'react-router-dom'
import { addDays, fromKey, todayKey, type DateKey } from '../dates'
import { useTodos } from '../context/useTodos'
import { ChevronLeft, ChevronRight } from './Icons'

/** Mobile-only row of the selected day's week (Mon–Sun) for one-tap day switching. */
export default function WeekStrip({ date }: { date: DateKey }) {
  const { todos } = useTodos()
  const today = todayKey()
  const monday = addDays(date, -((fromKey(date).getDay() + 6) % 7))
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))

  return (
    <div className="week-strip">
      <Link className="week-arrow" to={`/day/${addDays(date, -7)}`} aria-label="Previous week">
        <ChevronLeft />
      </Link>
      {days.map((d) => {
        const dayTodos = todos.filter((t) => t.date === d)
        const hasOpen = dayTodos.some((t) => !t.completed)
        const classes = ['week-day', d === date && 'is-selected', d === today && 'is-today']
          .filter(Boolean)
          .join(' ')
        return (
          <Link key={d} to={`/day/${d}`} className={classes} aria-current={d === date ? 'date' : undefined}>
            <span className="week-name">
              {fromKey(d).toLocaleDateString('en-US', { weekday: 'narrow' })}
            </span>
            <span className="week-num">{fromKey(d).getDate()}</span>
            <span className={`week-dot ${dayTodos.length ? (hasOpen ? 'has-open' : 'all-done') : ''}`} />
          </Link>
        )
      })}
      <Link className="week-arrow" to={`/day/${addDays(date, 7)}`} aria-label="Next week">
        <ChevronRight />
      </Link>
    </div>
  )
}

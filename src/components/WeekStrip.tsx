import { Link } from 'react-router-dom'
import { dayStats } from '../achievements'
import { addDays, fromKey, todayKey, type DateKey } from '../dates'
import { useTodos } from '../context/useTodos'
import { ChevronLeft, ChevronRight } from './Icons'
import { locale, useT } from '../i18n'

/** Mobile-only row of the selected day's week (Mon–Sun) for one-tap day switching. */
export default function WeekStrip({ date }: { date: DateKey }) {
  const { todos } = useTodos()
  const t = useT()
  const stats = dayStats(todos)
  const today = todayKey()
  const monday = addDays(date, -((fromKey(date).getDay() + 6) % 7))
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))

  return (
    <div className="week-strip">
      <Link className="week-arrow" to={`/day/${addDays(date, -7)}`} aria-label={t.calendar.prevWeek}>
        <ChevronLeft />
      </Link>
      {days.map((d) => {
        const s = stats.get(d)
        const classes = ['week-day', d === date && 'is-selected', d === today && 'is-today']
          .filter(Boolean)
          .join(' ')
        return (
          <Link key={d} to={`/day/${d}`} className={classes} aria-current={d === date ? 'date' : undefined}>
            <span className="week-name">
              {fromKey(d).toLocaleDateString(locale(), { weekday: 'narrow' })}
            </span>
            <span className="week-num">{fromKey(d).getDate()}</span>
            <span className={`week-dot ${s ? (s.open ? 'has-open' : 'all-done') : ''}`} />
          </Link>
        )
      })}
      <Link className="week-arrow" to={`/day/${addDays(date, 7)}`} aria-label={t.calendar.nextWeek}>
        <ChevronRight />
      </Link>
    </div>
  )
}

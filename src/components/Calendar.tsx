import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatMonth, fromKey, toKey, todayKey, type DateKey } from '../dates'
import { useTodos } from '../context/useTodos'
import { ChevronLeft, ChevronRight } from './Icons'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

interface Props {
  selected: DateKey | null
  /** Called after a day is picked (used to close the mobile calendar). */
  onPick?: () => void
}

export default function Calendar({ selected, onPick }: Props) {
  const routerNavigate = useNavigate()
  const navigate = (to: string) => {
    routerNavigate(to)
    onPick?.()
  }
  const { todos } = useTodos()
  const today = todayKey()

  const initial = fromKey(selected ?? today)
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() })

  // Open / done counts per day, for the markers under each date.
  const stats = useMemo(() => {
    const map = new Map<DateKey, { open: number; done: number }>()
    for (const t of todos) {
      const s = map.get(t.date) ?? { open: 0, done: 0 }
      if (t.completed) s.done++
      else s.open++
      map.set(t.date, s)
    }
    return map
  }, [todos])

  // 6 weeks, starting on the Monday on or before the 1st of the month.
  const first = new Date(view.year, view.month, 1)
  const offset = (first.getDay() + 6) % 7
  const days = Array.from({ length: 42 }, (_, i) => new Date(view.year, view.month, 1 - offset + i))

  function shiftMonth(delta: number) {
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  function goToday() {
    const d = new Date()
    setView({ year: d.getFullYear(), month: d.getMonth() })
    navigate(`/day/${today}`)
  }

  return (
    <div className="calendar">
      <div className="cal-header">
        <button className="cal-title" onClick={goToday} title="Jump to today">
          {formatMonth(view.year, view.month)}
        </button>
        <div className="cal-arrows">
          <button className="icon-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
            <ChevronLeft />
          </button>
          <button className="icon-btn" onClick={() => shiftMonth(1)} aria-label="Next month">
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="cal-grid">
        {WEEKDAYS.map((w) => (
          <div key={w} className="cal-weekday">{w}</div>
        ))}
        {days.map((d) => {
          const key = toKey(d)
          const s = stats.get(key)
          const classes = [
            'cal-day',
            d.getMonth() !== view.month && 'is-outside',
            key === today && 'is-today',
            key === selected && 'is-selected',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={key}
              className={classes}
              onClick={() => navigate(`/day/${key}`)}
              aria-label={`${d.toDateString()}${s ? `, ${s.open} open, ${s.done} done` : ''}`}
              aria-pressed={key === selected}
            >
              <span>{d.getDate()}</span>
              {s && <span className={`cal-dot ${s.open ? 'has-open' : 'all-done'}`} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

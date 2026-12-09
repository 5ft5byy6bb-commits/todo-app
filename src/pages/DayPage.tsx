import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import AddTodoForm from '../components/AddTodoForm'
import ProgressCard from '../components/ProgressCard'
import TodoItem from '../components/TodoItem'
import WeekStrip from '../components/WeekStrip'
import { Alert, ArrowRight, ChevronLeft, ChevronRight } from '../components/Icons'
import { useTodos } from '../context/useTodos'
import { useSwipeDays, type SwipeDirection } from '../components/useSwipeDays'
import { addDays, formatLong, formatShort, isValidKey, relativeLabel, todayKey } from '../dates'

export default function DayPage() {
  const { date } = useParams()
  const { todos, moveTodos } = useTodos()
  const today = todayKey()
  const swipe = (useLocation().state as { swipe?: SwipeDirection } | null)?.swipe
  useSwipeDays(isValidKey(date) ? date : today)

  if (!isValidKey(date)) return <Navigate to={`/day/${today}`} replace />

  const dayTodos = todos
    .filter((t) => t.date === date)
    .sort((a, b) => a.createdAt - b.createdAt)
  const open = dayTodos.filter((t) => !t.completed)
  const done = dayTodos.length - open.length

  const isToday = date === today
  const isPast = date < today
  const overdue = isToday ? todos.filter((t) => !t.completed && t.date < today) : []
  const next = addDays(date, 1)
  const relative = relativeLabel(date)
  // "Tuesday, December 8": the weekday is set in italic ink.
  const [weekday, ...rest] = formatLong(date).split(', ')

  return (
    // Keyed by day so a swipe replays the slide-in animation.
    <section key={date} className={`page ${swipe ? `swipe-${swipe}` : ''}`}>
      <WeekStrip date={date} />

      <header className="day-header">
        <div>
          <div className="eyebrow">{relative ?? (isPast ? 'Past day' : 'Upcoming')}</div>
          <h1>
            {rest.length ? (
              <>
                <em>{weekday},</em> {rest.join(', ')}
              </>
            ) : (
              weekday
            )}
          </h1>
        </div>
        <div className="day-nav">
          <Link className="icon-btn boxed" to={`/day/${addDays(date, -1)}`} aria-label="Previous day">
            <ChevronLeft />
          </Link>
          <Link className={`btn btn-soft ${isToday ? 'is-disabled' : ''}`} to={`/day/${today}`}>
            Today
          </Link>
          <Link className="icon-btn boxed" to={`/day/${next}`} aria-label="Next day">
            <ChevronRight />
          </Link>
        </div>
      </header>

      {dayTodos.length > 0 && <ProgressCard date={date} done={done} total={dayTodos.length} />}

      <AddTodoForm
        date={date}
        placeholder={isToday ? 'What needs to get done today?' : `Add a task for ${formatShort(date)}…`}
      />

      {dayTodos.length === 0 ? (
        <div className="empty">
          <p className="empty-title">No tasks for this day</p>
          <p>Add one above, or pick another day in the calendar.</p>
        </div>
      ) : (
        <ul className="todo-list">
          {dayTodos.map((t) => (
            <TodoItem key={t.id} todo={t} />
          ))}
        </ul>
      )}

      {open.length > 0 && (
        <button
          className="btn btn-outline push-all"
          onClick={() => moveTodos(open.map((t) => t.id), next)}
        >
          Push {open.length} open {open.length === 1 ? 'task' : 'tasks'} to{' '}
          {relativeLabel(next)?.toLowerCase() ?? formatShort(next)}
          <ArrowRight size={15} />
        </button>
      )}

      {overdue.length > 0 && (
        <div className="overdue">
          <div className="section-header">
            <h2 className="section-title warn">
              <Alert /> Overdue <span className="badge">{overdue.length}</span>
            </h2>
            <button className="btn btn-soft" onClick={() => moveTodos(overdue.map((t) => t.id), today)}>
              Move all to today
            </button>
          </div>
          <ul className="todo-list">
            {overdue.map((t) => (
              <TodoItem key={t.id} todo={t} />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

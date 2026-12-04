import { Link } from 'react-router-dom'
import AddTodoForm from '../components/AddTodoForm'
import TodoItem from '../components/TodoItem'
import { useTodos } from '../context/useTodos'
import { formatShort, relativeLabel, todayKey, type DateKey } from '../dates'
import type { Todo, TodoFilter } from '../types'

const config: Record<TodoFilter, { title: string; subtitle: string; empty: string }> = {
  all: { title: 'All tasks', subtitle: 'Everything, grouped by day', empty: 'Nothing here yet. Add your first task above.' },
  active: { title: 'Open', subtitle: 'Everything still to do', empty: 'No open tasks. Nice work.' },
  completed: { title: 'Completed', subtitle: 'Most recent days first', empty: 'No completed tasks yet.' },
}

export default function TodoListPage({ filter }: { filter: TodoFilter }) {
  const { todos, clearCompleted } = useTodos()
  const today = todayKey()
  const { title, subtitle, empty } = config[filter]

  const visible = todos.filter((t) =>
    filter === 'all' ? true : filter === 'active' ? !t.completed : t.completed,
  )

  const groups = new Map<DateKey, Todo[]>()
  for (const t of visible) groups.set(t.date, [...(groups.get(t.date) ?? []), t])
  const dates = [...groups.keys()].sort()
  if (filter === 'completed') dates.reverse()

  return (
    <section className="page">
      <header className="day-header">
        <div>
          <div className="eyebrow">{subtitle}</div>
          <h1>{title}</h1>
        </div>
        {filter === 'completed' && visible.length > 0 && (
          <button className="btn btn-soft" onClick={clearCompleted}>
            Clear completed
          </button>
        )}
      </header>

      {filter !== 'completed' && <AddTodoForm date={today} placeholder="Add a task for today…" />}

      {dates.length === 0 ? (
        <div className="empty">
          <p className="empty-title">{empty}</p>
        </div>
      ) : (
        dates.map((d) => {
          const items = groups.get(d)!
          const late = d < today && items.some((t) => !t.completed)
          const rel = relativeLabel(d)
          return (
            <div key={d} className="group">
              <Link to={`/day/${d}`} className={`group-title ${late ? 'warn' : ''}`}>
                {rel && <span className="group-rel">{rel}</span>}
                {formatShort(d)}
                <span className="group-count">{items.length}</span>
              </Link>
              <ul className="todo-list">
                {items.map((t) => (
                  <TodoItem key={t.id} todo={t} />
                ))}
              </ul>
            </div>
          )
        })
      )}
    </section>
  )
}

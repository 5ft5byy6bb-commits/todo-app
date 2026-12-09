import { addDays, todayKey } from '../dates'
import type { Todo } from '../types'
import { useTodos } from '../context/useTodos'
import { ArrowRight, Trash } from './Icons'
import { useT } from '../i18n'

export default function TodoItem({ todo }: { todo: Todo }) {
  const { toggleTodo, deleteTodo, moveTodos } = useTodos()
  const t = useT()
  const today = todayKey()
  const overdue = !todo.completed && todo.date < today

  // Overdue tasks come back to today; everything else moves one day forward.
  const target = overdue ? today : addDays(todo.date, 1)
  const moveLabel = overdue ? t.todo.toToday : t.todo.nextDay

  return (
    <li className={`todo ${todo.completed ? 'is-done' : ''}`}>
      <label className="todo-label">
        <input
          type="checkbox"
          className="checkbox"
          checked={todo.completed}
          onChange={() => toggleTodo(todo.id)}
        />
        <span className="todo-title">{todo.title}</span>
      </label>

      <div className="todo-actions">
        {!todo.completed && (
          <button
            className="chip-btn"
            onClick={() => moveTodos([todo.id], target)}
            title={overdue ? t.todo.moveToToday : t.todo.pushNext}
            aria-label={overdue ? t.todo.moveToToday : t.todo.pushNext}
          >
            <span className="chip-label">{moveLabel}</span>
            <ArrowRight size={14} />
          </button>
        )}
        <button
          className="icon-btn danger"
          onClick={() => deleteTodo(todo.id)}
          aria-label={t.todo.deleteItem(todo.title)}
          title={t.todo.delete}
        >
          <Trash size={15} />
        </button>
      </div>
    </li>
  )
}

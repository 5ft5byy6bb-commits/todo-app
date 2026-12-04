import { useEffect, useState, type ReactNode } from 'react'
import { toKey } from '../dates'
import type { Todo } from '../types'
import { TodoContext, type TodoContextValue } from './useTodos'

const STORAGE_KEY = 'todo-app:todos'

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<Todo>[]) : []
    // Tasks saved before days existed are placed on the day they were created.
    return parsed.map((t) => ({ ...t, date: t.date ?? toKey(new Date(t.createdAt ?? Date.now())) }) as Todo)
  } catch {
    return []
  }
}

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const value: TodoContextValue = {
    todos,
    addTodo: (title, date) =>
      setTodos((prev) => [
        ...prev,
        { id: crypto.randomUUID(), title, completed: false, createdAt: Date.now(), date },
      ]),
    toggleTodo: (id) =>
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))),
    deleteTodo: (id) => setTodos((prev) => prev.filter((t) => t.id !== id)),
    clearCompleted: () => setTodos((prev) => prev.filter((t) => !t.completed)),
    moveTodos: (ids, date) => {
      const set = new Set(ids)
      setTodos((prev) => prev.map((t) => (set.has(t.id) ? { ...t, date } : t)))
    },
  }

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>
}

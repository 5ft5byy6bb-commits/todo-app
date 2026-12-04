import { createContext, useContext } from 'react'
import type { DateKey } from '../dates'
import type { Todo } from '../types'

export interface TodoContextValue {
  todos: Todo[]
  addTodo: (title: string, date: DateKey) => void
  toggleTodo: (id: string) => void
  deleteTodo: (id: string) => void
  clearCompleted: () => void
  /** Move one or more tasks to another day. */
  moveTodos: (ids: string[], date: DateKey) => void
}

export const TodoContext = createContext<TodoContextValue | null>(null)

export function useTodos() {
  const ctx = useContext(TodoContext)
  if (!ctx) throw new Error('useTodos must be used inside <TodoProvider>')
  return ctx
}

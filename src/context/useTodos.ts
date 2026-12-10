import { createContext, useContext } from 'react'
import type { AchievementState } from '../achievements'
import type { DateKey } from '../dates'
import type { Todo } from '../types'

export interface AchievementToast {
  key: number
  achievementId: string
}

export interface TodoContextValue {
  todos: Todo[]
  addTodo: (title: string, date: DateKey) => void
  /** Add several tasks at once (one save, one round of achievements). */
  addTodos: (items: { title: string; date: DateKey }[]) => void
  toggleTodo: (id: string) => void
  deleteTodo: (id: string) => void
  clearCompleted: () => void
  /** Move one or more tasks to another day. */
  moveTodos: (ids: string[], date: DateKey) => void

  achievements: AchievementState
  /** Pop-ups for newly unlocked achievements. */
  toasts: AchievementToast[]
  dismissToast: (key: number) => void
  /** Id of a just-reached streak achievement to celebrate full-screen, or null. */
  streakSplash: string | null
  closeStreakSplash: () => void
  /** Test mode: unlock one achievement by hand. */
  unlockAchievement: (id: string) => void
  /** Test mode: lock every achievement again (counters and streaks are kept). */
  resetAchievements: () => void
}

export const TodoContext = createContext<TodoContextValue | null>(null)

export function useTodos() {
  const ctx = useContext(TodoContext)
  if (!ctx) throw new Error('useTodos must be used inside <TodoProvider>')
  return ctx
}

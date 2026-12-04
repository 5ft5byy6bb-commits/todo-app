import type { DateKey } from './dates'

export interface Todo {
  id: string
  title: string
  completed: boolean
  createdAt: number
  /** The day this task is planned for. */
  date: DateKey
  /** Set the first time the task is completed, so re-ticking doesn't count twice. */
  completedOnce?: boolean
}

export type TodoFilter = 'all' | 'active' | 'completed'

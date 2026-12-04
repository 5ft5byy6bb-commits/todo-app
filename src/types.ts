import type { DateKey } from './dates'

export interface Todo {
  id: string
  title: string
  completed: boolean
  createdAt: number
  /** The day this task is planned for. */
  date: DateKey
}

export type TodoFilter = 'all' | 'active' | 'completed'

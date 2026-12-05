import { useEffect, useState, type ReactNode } from 'react'
import {
  dayStats,
  EMPTY_ACHIEVEMENT_STATE,
  MILESTONE_ACHIEVEMENTS,
  STREAK_ACHIEVEMENTS,
  streakEndingAt,
  type AchievementState,
} from '../achievements'
import { toKey, todayKey } from '../dates'
import type { Todo } from '../types'
import { TodoContext, type AchievementToast, type TodoContextValue } from './useTodos'

const STORAGE_KEY = 'todo-app:todos'
const ACHIEVEMENTS_KEY = 'todo-app:achievements'
const TOAST_DURATION = 2500 // keep in sync with the toast-out delay in index.css

let nextToastKey = 1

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

function loadAchievements(): AchievementState {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY)
    return raw ? { ...EMPTY_ACHIEVEMENT_STATE, ...JSON.parse(raw) } : EMPTY_ACHIEVEMENT_STATE
  } catch {
    return EMPTY_ACHIEVEMENT_STATE
  }
}

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [achievements, setAchievements] = useState<AchievementState>(loadAchievements)
  const [toasts, setToasts] = useState<AchievementToast[]>([])
  const [streakSplash, setStreakSplash] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements))
  }, [achievements])

  // Another tab saved: take its data, so this tab doesn't overwrite it with an old copy.
  // (Saving an unchanged value fires no event, so the tabs don't echo each other.)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) setTodos(loadTodos())
      if (e.key === ACHIEVEMENTS_KEY || e.key === null) setAchievements(loadAchievements())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function dismissToast(key: number) {
    setToasts((prev) => prev.filter((t) => t.key !== key))
  }

  /** Unlock achievements (ignoring ones already unlocked) and show a pop-up for each new one. */
  function award(ids: string[], patch: Partial<Omit<AchievementState, 'unlocked'>> = {}) {
    const fresh = ids.filter((id) => !achievements.unlocked[id])
    const now = Date.now()
    setAchievements((prev) => ({
      ...prev,
      ...patch,
      unlocked: { ...prev.unlocked, ...Object.fromEntries(fresh.map((id) => [id, now])) },
    }))
    // The biggest new streak milestone gets a full-screen splash instead of a pop-up.
    const topStreak = STREAK_ACHIEVEMENTS.filter((a) => fresh.includes(a.id)).at(-1)
    if (topStreak) setStreakSplash(topStreak.id)

    for (const achievementId of fresh) {
      if (achievementId === topStreak?.id) continue
      const key = nextToastKey++
      setToasts((prev) => [...prev, { key, achievementId }])
      setTimeout(() => dismissToast(key), TOAST_DURATION)
    }
  }

  function toggleTodo(id: string) {
    const target = todos.find((t) => t.id === id)
    if (!target) return
    const completing = !target.completed
    const next = todos.map((t) =>
      t.id === id ? { ...t, completed: completing, completedOnce: t.completedOnce || completing } : t,
    )
    setTodos(next)
    if (!completing) return

    const ids = ['first-done']
    const patch: Partial<AchievementState> = {}

    if (!target.completedOnce) {
      const count = achievements.completedCount + 1
      patch.completedCount = count
      ids.push(...MILESTONE_ACHIEVEMENTS.filter((a) => count >= a.target!).map((a) => a.id))
    }

    // Streaks are awarded the moment the last task of a day is finished,
    // but never for days still ahead (planning and ticking a future week doesn't count).
    if (target.date <= todayKey() && dayStats(next).get(target.date)?.open === 0) {
      const streak = streakEndingAt(next, target.date)
      patch.bestStreak = Math.max(achievements.bestStreak, streak)
      ids.push(...STREAK_ACHIEVEMENTS.filter((a) => streak >= a.target!).map((a) => a.id))
    }

    award(ids, patch)
  }

  const value: TodoContextValue = {
    todos,
    addTodo: (title, date) => {
      setTodos((prev) => [
        ...prev,
        { id: crypto.randomUUID(), title, completed: false, createdAt: Date.now(), date },
      ])
      award(date > todayKey() ? ['first-task', 'plan-ahead'] : ['first-task'])
    },
    toggleTodo,
    deleteTodo: (id) => setTodos((prev) => prev.filter((t) => t.id !== id)),
    clearCompleted: () => setTodos((prev) => prev.filter((t) => !t.completed)),
    moveTodos: (ids, date) => {
      const set = new Set(ids)
      setTodos((prev) => prev.map((t) => (set.has(t.id) ? { ...t, date } : t)))
    },
    achievements,
    toasts,
    dismissToast,
    streakSplash,
    closeStreakSplash: () => setStreakSplash(null),
    unlockAchievement: (id) => award([id]),
    resetAchievements: () => setAchievements((prev) => ({ ...prev, unlocked: {} })),
  }

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>
}

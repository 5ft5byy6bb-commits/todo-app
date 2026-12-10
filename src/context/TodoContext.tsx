import { useEffect, useRef, useState, type ReactNode } from 'react'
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
import { supabase } from '../supabase'
import { useT } from '../i18n'
import { TodoContext, type AchievementToast, type TodoContextValue } from './useTodos'

// Where the app kept everything before accounts existed. Read once to import into the first account.
const STORAGE_KEY = 'todo-app:todos'
const ACHIEVEMENTS_KEY = 'todo-app:achievements'
const IMPORTED_KEY = 'todo-app:imported'
const TOAST_DURATION = 2500 // keep in sync with the toast-out delay in index.css

let nextToastKey = 1

interface TodoRow {
  id: string
  title: string
  completed: boolean
  completed_once: boolean
  created_at: number
  date: string
}

const toTodo = (r: TodoRow): Todo => ({
  id: r.id,
  title: r.title,
  completed: r.completed,
  completedOnce: r.completed_once,
  createdAt: Number(r.created_at),
  date: r.date,
})

const toRow = (t: Todo): TodoRow => ({
  id: t.id,
  title: t.title,
  completed: t.completed,
  completed_once: !!t.completedOnce,
  created_at: t.createdAt,
  date: t.date,
})

function loadLocalTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<Todo>[]) : []
    // Tasks saved before days existed are placed on the day they were created.
    return parsed.map((t) => ({ ...t, date: t.date ?? toKey(new Date(t.createdAt ?? Date.now())) }) as Todo)
  } catch {
    return []
  }
}

function loadLocalAchievements(): AchievementState | null {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY)
    return raw ? { ...EMPTY_ACHIEVEMENT_STATE, ...JSON.parse(raw) } : null
  } catch {
    return null
  }
}

/** Loads the user's data. The first account to log in on a browser gets that browser's old local tasks. */
async function loadFromServer(): Promise<{ todos: Todo[]; achievements: AchievementState }> {
  const [todosRes, achRes] = await Promise.all([
    supabase.from('todos').select('*').order('created_at'),
    supabase.from('achievements').select('state').maybeSingle(),
  ])
  if (todosRes.error) throw todosRes.error
  if (achRes.error) throw achRes.error
  let todos = (todosRes.data as TodoRow[]).map(toTodo)
  let achievements: AchievementState = achRes.data
    ? { ...EMPTY_ACHIEVEMENT_STATE, ...(achRes.data.state as Partial<AchievementState>) }
    : EMPTY_ACHIEVEMENT_STATE

  const isNewAccount = todos.length === 0 && !achRes.data
  if (isNewAccount && !localStorage.getItem(IMPORTED_KEY)) {
    const localTodos = loadLocalTodos()
    const localAch = loadLocalAchievements()
    if (localTodos.length) {
      const { error } = await supabase.from('todos').insert(localTodos.map(toRow))
      if (error) throw error
      todos = localTodos
    }
    if (localAch) {
      const { error } = await supabase.from('achievements').upsert({ state: localAch })
      if (error) throw error
      achievements = localAch
    }
    if (localTodos.length || localAch) localStorage.setItem(IMPORTED_KEY, new Date().toISOString())
  }
  return { todos, achievements }
}

export function TodoProvider({ children }: { children: ReactNode }) {
  const text = useT()
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [todos, setTodos] = useState<Todo[]>([])
  const [achievements, setAchievements] = useState<AchievementState>(EMPTY_ACHIEVEMENT_STATE)
  const [toasts, setToasts] = useState<AchievementToast[]>([])
  const [streakSplash, setStreakSplash] = useState<string | null>(null)
  const achievementsLoaded = useRef(false)

  async function reload() {
    try {
      const data = await loadFromServer()
      achievementsLoaded.current = false
      setTodos(data.todos)
      setAchievements(data.achievements)
      setLoaded(true)
      setLoadError(false)
    } catch (e) {
      console.error(e)
      setLoadError(true)
    }
  }

  useEffect(() => {
    reload()
    // Coming back to the tab (or from another device): pick up changes made elsewhere.
    const onVisible = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  // Save achievements whenever they change (but not right after loading them).
  useEffect(() => {
    if (!loaded) return
    if (!achievementsLoaded.current) {
      achievementsLoaded.current = true
      return
    }
    supabase
      .from('achievements')
      .upsert({ state: achievements, updated_at: new Date().toISOString() })
      .then(({ error }) => error && console.error(error))
  }, [achievements, loaded])

  /** Sends a change to the database; if it fails, the screen is reset to what's really saved. */
  function save(request: PromiseLike<{ error: unknown }>) {
    Promise.resolve(request).then(({ error }) => {
      if (error) {
        console.error(error)
        reload()
      }
    })
  }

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
    save(supabase.from('todos').update({ completed: completing, completed_once: target.completedOnce || completing }).eq('id', id))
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
      const todo: Todo = { id: crypto.randomUUID(), title, completed: false, createdAt: Date.now(), date }
      setTodos((prev) => [...prev, todo])
      save(supabase.from('todos').insert(toRow(todo)))
      award(date > todayKey() ? ['first-task', 'plan-ahead'] : ['first-task'])
    },
    addTodos: (items) => {
      if (!items.length) return
      const now = Date.now()
      const added: Todo[] = items.map((item, i) => ({
        id: crypto.randomUUID(),
        title: item.title,
        completed: false,
        createdAt: now + i,
        date: item.date,
      }))
      setTodos((prev) => [...prev, ...added])
      save(supabase.from('todos').insert(added.map(toRow)))
      award(added.some((t) => t.date > todayKey()) ? ['first-task', 'plan-ahead'] : ['first-task'])
    },
    toggleTodo,
    deleteTodo: (id) => {
      setTodos((prev) => prev.filter((t) => t.id !== id))
      save(supabase.from('todos').delete().eq('id', id))
    },
    clearCompleted: () => {
      const ids = todos.filter((t) => t.completed).map((t) => t.id)
      setTodos((prev) => prev.filter((t) => !t.completed))
      if (ids.length) save(supabase.from('todos').delete().in('id', ids))
    },
    moveTodos: (ids, date) => {
      const set = new Set(ids)
      setTodos((prev) => prev.map((t) => (set.has(t.id) ? { ...t, date } : t)))
      if (ids.length) save(supabase.from('todos').update({ date }).in('id', ids))
    },
    achievements,
    toasts,
    dismissToast,
    streakSplash,
    closeStreakSplash: () => setStreakSplash(null),
    unlockAchievement: (id) => award([id]),
    resetAchievements: () => setAchievements((prev) => ({ ...prev, unlocked: {} })),
  }

  if (!loaded) {
    return (
      <div className="loading-screen">
        {loadError ? (
          <button className="btn btn-soft" onClick={reload}>{text.loadError}</button>
        ) : (
          text.loading
        )}
      </div>
    )
  }

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>
}

import { addDays, todayKey, type DateKey } from './dates'
import type { Todo } from './types'

/**
 * TEST MODE: click a locked achievement on the achievements page to unlock it,
 * and show a "Reset all" button. Set to false before real use.
 */
export const ACHIEVEMENT_TEST_MODE = true

export type AchievementGroup = 'basics' | 'milestones' | 'streaks'

export interface Achievement {
  id: string
  group: AchievementGroup
  icon: string
  /** A line glyph, used by the medallion seal. */
  glyph?: 'pencil' | 'check' | 'calendar'
  title: string
  description: string
  /** Tasks completed (milestones) or days in a row (streaks) needed to unlock. */
  target?: number
}

/** What is stored between visits. Unlocked achievements stay unlocked even if tasks are deleted later. */
export interface AchievementState {
  unlocked: Record<string, number> // achievement id -> unlock time
  completedCount: number // tasks completed at least once
  bestStreak: number
}

export const EMPTY_ACHIEVEMENT_STATE: AchievementState = { unlocked: {}, completedCount: 0, bestStreak: 0 }

const basics: Achievement[] = [
  { id: 'first-task', group: 'basics', icon: '✏️', title: 'First entry', description: 'Add your first task' },
  { id: 'first-done', group: 'basics', icon: '✅', title: 'First win', description: 'Complete your first task' },
  { id: 'plan-ahead', group: 'basics', icon: '🗓️', title: 'Planning ahead', description: 'Plan a task for tomorrow or later' },
]

const milestones: Achievement[] = (
  [
    [10, '🎯', 'Getting things done'],
    [50, '🚀', 'Productive'],
    [100, '💯', 'Century'],
    [500, '🏔️', 'Unstoppable'],
    [1000, '⭐', 'Legend'],
  ] as const
).map(([n, icon, title]) => ({
  id: `done-${n}`,
  group: 'milestones',
  icon,
  title,
  description: `Complete ${n.toLocaleString('en-US')} tasks`,
  target: n,
}))

const streaks: Achievement[] = (
  [
    [1, '🌱', 'Perfect day', 'Finish every task of a day'],
    [2, '🔥', 'Two in a row', '2 perfect days in a row'],
    [3, '⚡', 'Hat trick', '3 perfect days in a row'],
    [5, '🖐️', 'High five', '5 perfect days in a row'],
    [7, '📅', 'One week', 'A full week of perfect days'],
    [14, '💪', 'Two weeks', '14 perfect days in a row'],
    [30, '🏅', 'One month', '30 perfect days in a row'],
    [60, '🥇', 'Two months', '60 perfect days in a row'],
    [90, '🏆', 'Quarter year', '90 perfect days in a row'],
    [180, '💎', 'Half a year', '180 perfect days in a row'],
    [365, '👑', 'One year', '365 perfect days in a row'],
  ] as const
).map(([n, icon, title, description]) => ({ id: `streak-${n}`, group: 'streaks', icon, title, description, target: n }))

export const MILESTONE_ACHIEVEMENTS = milestones
export const STREAK_ACHIEVEMENTS = streaks
export const ACHIEVEMENTS: Achievement[] = [...basics, ...milestones, ...streaks]
export const ACHIEVEMENT_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]))

/** Open and done task counts per day. The one place that decides what "all done" means. */
export function dayStats(todos: Todo[]): Map<DateKey, { open: number; done: number }> {
  const stats = new Map<DateKey, { open: number; done: number }>()
  for (const t of todos) {
    const s = stats.get(t.date) ?? { open: 0, done: 0 }
    if (t.completed) s.done++
    else s.open++
    stats.set(t.date, s)
  }
  return stats
}

/** A day is perfect when it has at least one task and every task is done. */
function perfectDays(todos: Todo[]): Set<DateKey> {
  return new Set([...dayStats(todos)].filter(([, s]) => s.open === 0).map(([d]) => d))
}

/** Number of perfect days in a row, counting back from (and including) `date`. */
export function streakEndingAt(todos: Todo[], date: DateKey): number {
  const perfect = perfectDays(todos)
  let count = 0
  for (let d = date; perfect.has(d); d = addDays(d, -1)) count++
  return count
}

/** The running streak: includes today if it's already perfect, otherwise ends yesterday (today isn't over yet). */
export function currentStreak(todos: Todo[]): number {
  const today = todayKey()
  return streakEndingAt(todos, today) || streakEndingAt(todos, addDays(today, -1))
}

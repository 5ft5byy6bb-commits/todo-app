import { describe, expect, it } from 'vitest'
import { currentStreak, dayStats, streakEndingAt } from './achievements'
import { addDays, todayKey } from './dates'
import type { Todo } from './types'

let nextId = 0
const task = (date: string, completed: boolean): Todo => ({
  id: String(nextId++),
  title: 'task',
  completed,
  createdAt: 0,
  date,
})
const t = todayKey()
const daysAgo = (n: number) => addDays(t, -n)

describe('streaks', () => {
  it('counts perfect days in a row up to the given day', () => {
    const todos = [task(daysAgo(2), true), task(daysAgo(1), true), task(t, true), task(t, true)]
    expect(streakEndingAt(todos, t)).toBe(3)
  })

  it('keeps yesterday\'s streak alive while today is unfinished', () => {
    const todos = [task(daysAgo(2), true), task(daysAgo(1), true), task(t, false)]
    expect(currentStreak(todos)).toBe(2)
  })

  it('is broken by a day without tasks', () => {
    const todos = [task(daysAgo(3), true), task(daysAgo(1), true), task(t, true)]
    expect(streakEndingAt(todos, t)).toBe(2)
  })

  it('is broken by a day with an open task', () => {
    const todos = [task(daysAgo(1), true), task(daysAgo(1), false), task(t, true)]
    expect(streakEndingAt(todos, t)).toBe(1)
  })

  it('reaches a full year', () => {
    const todos = Array.from({ length: 365 }, (_, i) => task(daysAgo(i), true))
    expect(streakEndingAt(todos, t)).toBe(365)
  })
})

describe('dayStats', () => {
  it('counts open and done tasks per day', () => {
    const stats = dayStats([task(t, true), task(t, false), task(daysAgo(1), true)])
    expect(stats.get(t)).toEqual({ open: 1, done: 1 })
    expect(stats.get(daysAgo(1))).toEqual({ open: 0, done: 1 })
  })
})

describe('addDays', () => {
  it('crosses month, year and daylight-saving boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30') // clocks change on Mar 29 in Europe
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26') // and back on Oct 25
  })
})

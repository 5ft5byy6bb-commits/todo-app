import { addDays, type DateKey } from './dates'

/**
 * The study buddy's planner. Given the topics of a test and its date, it spreads
 * the work over the days before: first every topic is learned, later each one is
 * reviewed again, the day before the test is a final review of everything, and
 * the test itself goes on its own day.
 */

export type SessionKind = 'learn' | 'review' | 'final' | 'test'

export interface StudySession {
  date: DateKey
  kind: SessionKind
  /** Set for learn and review sessions. */
  topic?: string
}

/** How far ahead a test can be: room for finals, but no endless calendars from a typo'd year. */
export const MAX_DAYS_AHEAD = 2 * 366
export const MAX_TOPICS = 20

const KIND_ORDER: Record<SessionKind, number> = { learn: 0, review: 1, final: 2, test: 3 }

/** Topics typed one per line or separated by commas; bullets and duplicates are dropped. */
export function parseTopics(text: string): string[] {
  const seen = new Set<string>()
  const topics: string[] = []
  for (const raw of text.split(/[\n,;]+/)) {
    const topic = raw.replace(/^\s*([-*•]|\d+[.)])\s+/, '').trim().slice(0, 80)
    if (!topic || seen.has(topic.toLowerCase())) continue
    seen.add(topic.toLowerCase())
    topics.push(topic)
    if (topics.length === MAX_TOPICS) break
  }
  return topics
}

/**
 * The days studying can happen on: every day from today up to the day before the test.
 * Empty if the test isn't in the future.
 */
export function studyWindow(testDate: DateKey, today: DateKey): DateKey[] {
  const days: DateKey[] = []
  for (let d = addDays(testDate, -1); d >= today && days.length < MAX_DAYS_AHEAD; d = addDays(d, -1)) {
    days.unshift(d)
  }
  return days
}

/**
 * The plan for a test on `testDate`, studying from `today` on. Days in `skip` get nothing:
 * their sessions are spread over the other days. If every day is skipped, only the test is
 * planned. Empty if there's nothing to plan.
 */
export function planStudy(
  topics: string[],
  testDate: DateKey,
  today: DateKey,
  skip: ReadonlySet<DateKey> = new Set(),
): StudySession[] {
  if (!topics.length || testDate <= today) return []

  const days = studyWindow(testDate, today).filter((d) => !skip.has(d))
  if (!days.length) return [{ date: testDate, kind: 'test' }]

  const sessions: StudySession[] = []
  const finalDay = days[days.length - 1]
  const before = days.slice(0, -1)

  if (before.length === 0) {
    // Only one day left: learn everything, then the final review on the same day.
    for (const topic of topics) sessions.push({ date: finalDay, kind: 'learn', topic })
  } else {
    // About the first 60% of the days are for learning, the rest for a first review.
    const n = topics.length
    // Topics are spread over the learning days, so a long run-up (finals) gets gaps instead of
    // learning everything in the first few days. Keep at least one day for review when there are two.
    const learnDays = Math.min(Math.max(1, Math.ceil(before.length * 0.6)), Math.max(1, before.length - 1))
    const reviewDays = before.length - learnDays
    topics.forEach((topic, i) => {
      sessions.push({ date: before[Math.floor((i * learnDays) / n)], kind: 'learn', topic })
      if (reviewDays > 0) {
        sessions.push({ date: before[learnDays + Math.floor((i * reviewDays) / n)], kind: 'review', topic })
      }
    })
  }

  sessions.push({ date: finalDay, kind: 'final' })
  sessions.push({ date: testDate, kind: 'test' })

  return sessions.sort((a, b) => a.date.localeCompare(b.date) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind])
}

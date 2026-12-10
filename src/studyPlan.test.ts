import { describe, expect, it } from 'vitest'
import { addDays } from './dates'
import { MAX_DAYS_AHEAD, parseTopics, planStudy, studyWindow } from './studyPlan'

const today = '2026-03-02'
const inDays = (n: number) => addDays(today, n)

describe('parseTopics', () => {
  it('splits on lines and commas, drops bullets, blanks and duplicates', () => {
    expect(parseTopics('- Fractions\n2. Percentages, equations;\n\nfractions\n• Graphs')).toEqual([
      'Fractions',
      'Percentages',
      'equations',
      'Graphs',
    ])
  })

  it('keeps numbers that are part of a topic', () => {
    expect(parseTopics('2nd world war')).toEqual(['2nd world war'])
  })
})

describe('planStudy', () => {
  const topics = ['A', 'B', 'C', 'D']

  it('plans nothing without topics or for a test that is not in the future', () => {
    expect(planStudy([], inDays(5), today)).toEqual([])
    expect(planStudy(topics, today, today)).toEqual([])
    expect(planStudy(topics, inDays(-1), today)).toEqual([])
  })

  it('learns every topic before reviewing it, and both before the final review', () => {
    const plan = planStudy(topics, inDays(10), today)
    for (const topic of topics) {
      const learn = plan.find((s) => s.kind === 'learn' && s.topic === topic)!
      const review = plan.find((s) => s.kind === 'review' && s.topic === topic)!
      expect(learn.date < review.date).toBe(true)
      expect(review.date < inDays(9)).toBe(true)
    }
    expect(plan.find((s) => s.kind === 'final')!.date).toBe(inDays(9))
    expect(plan.at(-1)).toEqual({ date: inDays(10), kind: 'test' })
  })

  it('puts everything on today when the test is tomorrow', () => {
    const plan = planStudy(topics, inDays(1), today)
    expect(plan.filter((s) => s.date === today)).toHaveLength(topics.length + 1)
    expect(plan.some((s) => s.kind === 'review')).toBe(false)
  })

  it('starts today however far away the test is', () => {
    const far = planStudy(topics, inDays(120), today)
    expect(far[0].date).toBe(today)
    expect(far.find((s) => s.kind === 'final')!.date).toBe(inDays(119))
    // Learning is spread over the first 60% of the time, not crammed into the first days.
    const learnDates = far.filter((s) => s.kind === 'learn').map((s) => s.date)
    expect(new Set(learnDates).size).toBe(topics.length)
    expect(learnDates.at(-1)! > inDays(50)).toBe(true)
    expect(far.filter((s) => s.kind === 'review').every((s) => s.date >= inDays(72))).toBe(true)
    const near = planStudy(topics, inDays(3), today)
    expect(near.every((s) => s.date >= today)).toBe(true)
  })

  it('moves the sessions of skipped days to the other days', () => {
    const skip = new Set([inDays(0), inDays(3), inDays(9)])
    const full = planStudy(topics, inDays(10), today)
    const plan = planStudy(topics, inDays(10), today, skip)
    expect(plan.some((s) => skip.has(s.date))).toBe(false)
    expect(plan).toHaveLength(full.length)
    for (const topic of topics) {
      expect(plan.filter((s) => s.topic === topic).map((s) => s.kind)).toEqual(['learn', 'review'])
    }
    // The final review moves to the last free day, the test stays put.
    expect(plan.find((s) => s.kind === 'final')!.date).toBe(inDays(8))
    expect(plan.at(-1)).toEqual({ date: inDays(10), kind: 'test' })
  })

  it('plans only the test when every study day is skipped', () => {
    expect(planStudy(topics, inDays(3), today, new Set(studyWindow(inDays(3), today)))).toEqual([
      { date: inDays(3), kind: 'test' },
    ])
  })
})

describe('studyWindow', () => {
  it('lists the days from today up to the day before the test', () => {
    expect(studyWindow(inDays(3), today)).toEqual([inDays(0), inDays(1), inDays(2)])
    expect(studyWindow(today, today)).toEqual([])
    expect(studyWindow(inDays(90), today)).toHaveLength(90)
    expect(studyWindow(inDays(5000), today)).toHaveLength(MAX_DAYS_AHEAD)
  })
})

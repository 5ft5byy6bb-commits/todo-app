import { describe, expect, it } from 'vitest'
import { addDays } from './dates'
import { MAX_STUDY_DAYS, parseTopics, planStudy } from './studyPlan'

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

  it('starts at most MAX_STUDY_DAYS before the test and never before today', () => {
    const far = planStudy(topics, inDays(90), today)
    expect(far[0].date).toBe(inDays(90 - MAX_STUDY_DAYS))
    const near = planStudy(topics, inDays(3), today)
    expect(near.every((s) => s.date >= today)).toBe(true)
  })
})

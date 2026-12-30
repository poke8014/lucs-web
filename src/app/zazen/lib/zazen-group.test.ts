import { describe, expect, it } from 'vitest'
import { PARTS } from './flow'
import { groupQuestionFor, markAsked, wasAsked } from './group'
import { newGoal, STEP_IDS } from './plan'

describe('questions for the group', () => {
  it('asks once for a whole step, whichever of its cards is showing', () => {
    const why = groupQuestionFor('why', 'why')
    expect(why).toMatchObject({ id: 'why', own: false })
    expect(groupQuestionFor('why', 'deeper')).toEqual(why)
    expect(groupQuestionFor('habits', 'action')?.id).toBe('habits')
  })

  it('comes up once for each part of setting up a goal, at the end of it', () => {
    for (const { steps } of PARTS) {
      const asking = steps.filter((step) => groupQuestionFor(step, null))
      expect(asking).toEqual(steps.slice(-1))
    }
    expect(groupQuestionFor('card', null)).toBeUndefined()
  })

  it('waits for the last card of the part, the friend who will ask included', () => {
    const last = groupQuestionFor('first_time', 'witness')
    expect(last).toMatchObject({ id: 'first_time', own: false })
    expect(groupQuestionFor('first_time', 'first')).toEqual(last)
  })

  it('gives a card its own question where the step has several', () => {
    expect(groupQuestionFor('stamps', 'milestones')).toMatchObject({ id: 'milestones', own: true })
    expect(groupQuestionFor('stamps', 'celebrate')).toMatchObject({ id: 'celebrate', own: true })
    expect(groupQuestionFor('stamps', 'first_milestone')).toBeUndefined()
  })

  it('is written as "I", for each person to answer out loud', () => {
    const texts = [
      ...STEP_IDS.map((step) => groupQuestionFor(step, null)),
      groupQuestionFor('stamps', 'milestones'),
      groupQuestionFor('stamps', 'celebrate'),
    ].flatMap((q) => (q ? [q.text] : []))
    expect(texts).toHaveLength(6)
    for (const text of texts) {
      expect(text).toMatch(/\b(I|my|me)\b/)
      expect(text).not.toMatch(/\b(you|your)\b/i)
    }
  })

  it('remembers for each goal what has come up', () => {
    const q = groupQuestionFor('why', 'why')!
    const goal = newGoal('Run', '2026-12-29T12:00:00.000Z')
    expect(wasAsked(goal, q)).toBe(false)
    const after = { ...goal, ...markAsked(goal, q) }
    expect(wasAsked(after, q)).toBe(true)
    expect(markAsked(after, q)).toEqual({ groupAsked: ['why'] })
  })
})

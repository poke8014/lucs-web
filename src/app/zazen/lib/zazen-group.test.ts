import { describe, expect, it } from 'vitest'
import { groupQuestionFor, markAsked, wasAsked } from './group'
import { newGoal, STEP_IDS } from './plan'

describe('questions for the group', () => {
  it('asks once for a whole step, whichever of its cards is showing', () => {
    const why = groupQuestionFor('why', 'why')
    expect(why).toMatchObject({ id: 'why', own: false })
    expect(groupQuestionFor('why', 'deeper')).toEqual(why)
    expect(groupQuestionFor('habits', 'action')?.id).toBe('habits')
  })

  it('waits for the why before the goal is shared, and leaves the daily card alone', () => {
    expect(groupQuestionFor('first_goal', null)).toBeUndefined()
    expect(groupQuestionFor('why', 'why')?.text).toMatch(/my goal, why now, and why does it matter/)
    expect(groupQuestionFor('card', null)).toBeUndefined()
  })

  it('gives a card its own question where the step has several', () => {
    expect(groupQuestionFor('first_time', 'first')).toMatchObject({ id: 'first', own: true })
    expect(groupQuestionFor('stamps', 'milestones')).toMatchObject({ id: 'milestones', own: true })
    expect(groupQuestionFor('first_time', 'witness')).toBeUndefined()
    expect(groupQuestionFor('stamps', 'first_milestone')).toBeUndefined()
  })

  it('is written as "I", for each person to answer out loud', () => {
    const texts = [
      ...STEP_IDS.map((step) => groupQuestionFor(step, null)),
      groupQuestionFor('first_time', 'first'),
      groupQuestionFor('stamps', 'milestones'),
      groupQuestionFor('stamps', 'celebrate'),
    ].flatMap((q) => (q ? [q.text] : []))
    expect(texts).toHaveLength(9)
    for (const text of texts) {
      expect(text).toMatch(/\b(I|my|me)\b/)
      expect(text).not.toMatch(/\b(you|your)\b/i)
    }
  })

  it('remembers for each goal what has come up', () => {
    const q = groupQuestionFor('target', 'target')!
    const goal = newGoal('Run', '2026-12-29T12:00:00.000Z')
    expect(wasAsked(goal, q)).toBe(false)
    const after = { ...goal, ...markAsked(goal, q) }
    expect(wasAsked(after, q)).toBe(true)
    expect(markAsked(after, q)).toEqual({ groupAsked: ['target'] })
  })
})

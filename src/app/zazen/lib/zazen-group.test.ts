import { describe, expect, it } from 'vitest'
import { groupQuestionFor, markAsked, wasAsked } from './group'
import { newGoal } from './plan'

describe('questions for the group', () => {
  it('asks once for a whole step, whichever of its cards is showing', () => {
    const why = groupQuestionFor('why', 'why')
    expect(why).toMatchObject({ id: 'why', own: false })
    expect(groupQuestionFor('why', 'deeper')).toEqual(why)
    expect(groupQuestionFor('habits', 'action')?.id).toBe('habits')
  })

  it('gives a card its own question where the step has several', () => {
    expect(groupQuestionFor('first_time', 'first')).toMatchObject({ id: 'first', own: true })
    expect(groupQuestionFor('stamps', 'milestones')).toMatchObject({ id: 'milestones', own: true })
    expect(groupQuestionFor('first_time', 'witness')).toBeUndefined()
    expect(groupQuestionFor('stamps', 'first_milestone')).toBeUndefined()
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

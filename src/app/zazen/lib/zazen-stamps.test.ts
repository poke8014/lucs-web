import { describe, expect, it } from 'vitest'
import { newGoal } from './plan'
import { canHaveFewer, halfwaySpot, milestoneSpots, namedMilestones, resizeStampCard, writeMilestone } from './stamps'
import type { Goal } from './types'

const goal = (stampSteps?: string[], stampCount?: Goal['stampCount']): Goal => ({
  ...newGoal('Save', '2026-12-29T12:00:00.000Z'),
  stampSteps,
  stampCount,
})
const blanks = (n: number) => Array<string>(n).fill('')

describe('the stamp card', () => {
  it('has ten spots, named or not', () => {
    expect(milestoneSpots(goal())).toEqual(blanks(10))
    expect(milestoneSpots(goal(['a', 'b']))).toEqual(['a', 'b', ...blanks(8)])
    expect(namedMilestones(goal(['a', ' ', 'b']))).toEqual(['a', 'b'])
  })

  it('puts the first milestone first and the halfway one in the middle', () => {
    let g = goal()
    g = { ...g, ...writeMilestone(g, 0, 'first') }
    g = { ...g, ...writeMilestone(g, halfwaySpot(10), 'half') }
    expect(milestoneSpots(g)).toEqual(['first', '', '', '', 'half', ...blanks(5)])
  })
})

describe('five instead of ten', () => {
  const resize = (g: Goal, count: 5 | 10) => milestoneSpots({ ...g, ...resizeStampCard(g, count) })

  it('keeps the first and the halfway milestone in their places, both ways', () => {
    const five = resize(goal(['first', '', '', '', 'half']), 5)
    expect(five).toEqual(['first', '', 'half', '', ''])
    expect(resize(goal(five, 5), 10)).toEqual(['first', '', '', '', 'half', ...blanks(5)])
  })

  it('closes the gaps when the halves are uneven', () => {
    expect(resize(goal(['a', 'b', 'c', '', 'half', 'd']), 5)).toEqual(['a', 'b', 'c', 'half', 'd'])
  })

  it('never drops a milestone', () => {
    const six = goal(['a', 'b', 'c', 'd', 'e', 'f'])
    expect(canHaveFewer(six)).toBe(false)
    expect(resize(six, 5)).toEqual(milestoneSpots(six))
  })
})

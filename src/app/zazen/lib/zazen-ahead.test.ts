import { describe, expect, it } from 'vitest'
import { goalIdeas, hasLookedAhead, toggleArea } from './ahead'
import { emptyPlan, mergeGoal, newGoal } from './plan'
import type { AreaWish, LookAhead, ZazenPlan } from './types'

const NOW = '2026-12-29T12:00:00.000Z'

function plan(lookAhead?: LookAhead, ...titles: string[]): ZazenPlan {
  const goals = titles.map((t) => ({ ...newGoal(t, NOW), id: t }))
  return { ...emptyPlan('2026-12-29', NOW), goals, lookAhead }
}

describe('goalIdeas', () => {
  const ahead: LookAhead = {
    proud: 'Run a half marathon ',
    areas: [
      { area: 'Home', wish: 'Fix the kitchen' },
      { area: 'Fun', wish: ' ' },
    ],
    putOff: 'Learn to swim',
    sayNo: 'Working on Sundays',
    obstacle: 'Work gets loud',
    movie: 'Slow Mornings',
  }

  it('offers what could be a goal, tagged with its part of life, and nothing else', () => {
    expect(goalIdeas(plan(ahead))).toEqual([
      { title: 'Run a half marathon' },
      { title: 'Fix the kitchen', area: 'Home' },
      { title: 'Learn to swim' },
    ])
    expect(goalIdeas(plan())).toEqual([])
  })

  it('leaves out goals already on the list, however they are typed or merged', () => {
    const p = plan(ahead, 'run a HALF marathon', 'Fix the kitchen', 'Save')
    expect(goalIdeas(mergeGoal(p, 'Fix the kitchen', 'Save'))).toEqual([{ title: 'Learn to swim' }])
  })

  it('offers the same words once', () => {
    expect(goalIdeas(plan({ proud: 'Swim', putOff: 'swim' }))).toEqual([{ title: 'Swim' }])
  })
})

describe('toggleArea', () => {
  it('picks up to three, and lets go', () => {
    const three = ['Health', 'Fun', 'Home'].reduce<AreaWish[]>((areas, a) => toggleArea(areas, a), [])
    expect(three.map((a) => a.area)).toEqual(['Health', 'Fun', 'Home'])
    expect(toggleArea(three, 'Work')).toBe(three)
    expect(toggleArea(three, 'Fun').map((a) => a.area)).toEqual(['Health', 'Home'])
  })

  it('takes back what was written before', () => {
    expect(toggleArea([], 'Fun', 'One concert a month')).toEqual([{ area: 'Fun', wish: 'One concert a month' }])
  })
})

describe('hasLookedAhead', () => {
  it('needs a real answer or a picked area', () => {
    expect(hasLookedAhead(undefined)).toBe(false)
    expect(hasLookedAhead({ proud: ' ', areas: [] })).toBe(false)
    expect(hasLookedAhead({ movie: 'Slow Mornings' })).toBe(true)
    expect(hasLookedAhead({ areas: [{ area: 'Fun', wish: '' }] })).toBe(true)
  })
})

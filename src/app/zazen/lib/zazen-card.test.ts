import { describe, expect, it } from 'vitest'
import { goalCard, stampCard } from './card'
import { newGoal, newHabit } from './plan'
import type { Goal } from './types'

const goal = (patch: Partial<Goal>): Goal => ({ ...newGoal('Save $5,000', '2026-12-28T12:00:00.000Z'), id: 'g', ...patch })

describe('the goal card', () => {
  it('has the goal on one side and the deepest why on the other, and nothing else', () => {
    const card = goalCard(
      goal({
        why: ['money', 'So a car repair is an errand', ' '],
        target: { text: '$1,500 in the account', due: '2027-04-05' },
        habits: [newHabit('move $125')],
        firstTime: { date: '2027-01-04' },
        witness: 'Sam',
      }),
    )
    expect(card).toEqual({ id: 'g', kind: 'goal', goal: 'Save $5,000', why: 'So a car repair is an errand' })
  })
})

describe('the stamp card', () => {
  it('keeps a spot for every milestone, blank ones too', () => {
    const card = stampCard(goal({ stampCount: 5, stampSteps: ['Open the account', ' ', '$2,500 saved'], celebration: 'Dinner by the water' }))
    expect(card).toEqual({
      id: 'g-stamps',
      kind: 'stamps',
      goal: 'Save $5,000',
      spots: ['Open the account', '', '$2,500 saved', '', ''],
      celebration: 'Dinner by the water',
    })
  })
})

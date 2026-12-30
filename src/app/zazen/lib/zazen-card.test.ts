import { describe, expect, it } from 'vitest'
import { goalCard, stampCard, stepCards } from './card'
import { newGoal, newHabit } from './plan'
import { halfwaySpot } from './stamps'
import type { Goal, Habit } from './types'

const goal = (patch: Partial<Goal>): Goal => ({ ...newGoal('Save $5,000', '2026-12-28T12:00:00.000Z'), id: 'g', ...patch })

const step = (patch: Partial<Habit>) => stepCards(goal({ habits: [{ ...newHabit('move $125'), id: 'h', ...patch }] }))[0]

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

describe('the card for a weekly step', () => {
  it('has what to do, how often and when, and leaves the rough day out', () => {
    expect(step({ cue: 'I pour coffee', perWeek: 1, minimumVersion: 'move $5' })).toEqual({
      id: 'g-h',
      kind: 'step',
      often: 'Once a week',
      action: 'Move $125',
      when: 'I pour coffee',
    })
  })

  it('keeps an answer the way it was written, whatever its shape', () => {
    const card = step({ cue: 'Mondays, maybe Wednesday too', action: ' gym ' })
    expect([card.when, card.action]).toEqual(['Mondays, maybe Wednesday too', 'Gym'])
  })

  it('does not say "When" twice', () => {
    for (const cue of ['When I pour coffee,', 'whenever I pour coffee', 'I pour coffee']) expect(step({ cue }).when, cue).toBe('I pour coffee')
    expect(step({ cue: 'Whenever' }).when).toBe('Whenever')
  })

  it('says how much each time, for a plan that gives a number', () => {
    expect(step({ action: 'run', amount: 20, unit: 'minutes' }).action).toBe('Run (20 minutes)')
  })

  it('is one for each step, without the ones that are blank or replaced', () => {
    const cards = stepCards(goal({ habits: [newHabit(' '), { ...newHabit('old one'), retiredAt: 'x' }, newHabit('Run'), newHabit('Stretch')] }))
    expect(cards.map((c) => [c.action, c.when])).toEqual([['Run', undefined], ['Stretch', undefined]])
  })
})

describe('the stamp card', () => {
  it('keeps a spot for every milestone, blank ones too', () => {
    const card = stampCard(goal({ stampCount: 5, stampSteps: ['Open the account', ' ', '$2,500 saved'], celebration: 'Dinner by the water' }))
    expect(card).toEqual({
      id: 'g-stamps',
      kind: 'stamps',
      goal: 'Save $5,000',
      front: ['Open the account', '', '$2,500 saved', '', ''],
      back: [],
      celebration: 'Dinner by the water',
    })
  })

  it('has five of ten on each side, and turns over at the halfway milestone', () => {
    const steps = Array.from({ length: 10 }, (_, i) => `$${(i + 1) * 500} saved`)
    const { front, back } = stampCard(goal({ stampSteps: steps }))
    expect([front.length, back.length]).toEqual([5, 5])
    expect([...front, ...back]).toEqual(steps)
    expect(front.at(-1)).toBe(steps[halfwaySpot(10)])
  })
})

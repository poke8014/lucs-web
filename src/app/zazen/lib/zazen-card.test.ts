import { describe, expect, it } from 'vitest'
import { goalCard, slipCards, stampCard, stepCards } from './card'
import { newGoal, newHabit } from './plan'
import type { Goal, Habit, PremortemEntry } from './types'

const goal = (patch: Partial<Goal>): Goal => ({ ...newGoal('Save $5,000', '2026-12-28T12:00:00.000Z'), id: 'g', ...patch })
const step = (patch: Partial<Habit>) => stepCards(goal({ habits: [{ ...newHabit('move $125'), id: 'h', ...patch }] }))[0]
const slip = (patch: Partial<PremortemEntry>) =>
  slipCards(goal({ premortem: [{ id: 'r', failure: 'It rains', ifThen: 'Pick a short trail', ...patch }] }))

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
  it('has the step on the front and the rough day on the back', () => {
    expect(step({ cue: 'I pour coffee', perWeek: 1, minimumVersion: 'move $5' })).toEqual({
      id: 'g-h',
      kind: 'step',
      when: 'I pour coffee',
      action: 'move $125',
      often: 'Once a week',
      rough: 'move $5',
    })
  })

  it('keeps an answer the way it was written, whatever its shape', () => {
    const card = step({ cue: 'Mondays, maybe Wednesday too', action: 'gym' })
    expect([card.when, card.action]).toEqual(['Mondays, maybe Wednesday too', 'gym'])
  })

  it('does not say "When" or "I will" twice', () => {
    for (const cue of ['When I pour coffee,', 'whenever I pour coffee', 'I pour coffee']) expect(step({ cue }).when, cue).toBe('I pour coffee')
    for (const action of ['I will run', "I'll run", 'i’ll run', 'run']) expect(step({ action }).action, action).toBe('run')
    expect(step({ cue: 'Whenever' }).when).toBe('Whenever')
    expect(step({ action: 'I will' }).action).toBe('I will')
  })

  it('says how much each time, for a plan that gives a number', () => {
    expect(step({ action: 'run', amount: 20, unit: 'minutes' }).action).toBe('run (20 minutes)')
  })

  it('leaves out steps that are blank or replaced, and what was left open', () => {
    const cards = stepCards(goal({ habits: [newHabit(' '), { ...newHabit('old one'), retiredAt: 'x' }, newHabit('Run')] }))
    expect(cards).toHaveLength(1)
    expect([cards[0].when, cards[0].rough]).toEqual([undefined, undefined])
  })
})

describe('the card for what could get in the way', () => {
  it('needs the reason and the way back', () => {
    expect(slip({})).toEqual([{ id: 'g-r', kind: 'slip', risk: 'It rains', label: 'How I get back to it', wayBack: 'Pick a short trail' }])
    expect(slip({ ifThen: ' ' })).toEqual([])
    expect(slip({ failure: '' })).toEqual([])
  })

  it('names the way back after what someone said about the danger', () => {
    const label = (patch: Partial<PremortemEntry>) => slip({ failure: 'It scares me', ...patch })[0].label
    expect(label({ danger: true })).toBe('What makes it safe')
    expect(label({ danger: false })).toBe('The smallest step I can take anyway')
    expect(label({})).toBe('How I get back to it')
  })

  it('forgets the danger once the reason is about something else', () => {
    expect(slip({ failure: 'It rains', danger: true })[0].label).toBe('How I get back to it')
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

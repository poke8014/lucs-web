import { describe, expect, it } from 'vitest'
import { buildDeck } from './deck'
import { setPillars } from './pillars'
import { cardNumber, emptyPlan, newGoal, newHabit, replaceHabit, resizeHabit } from './plan'
import type { Habit, ZazenPlan } from './types'

const NOW = '2027-01-06T12:00:00.000Z'

function plan(habit: Partial<Habit> = {}): ZazenPlan {
  const h: Habit = { ...newHabit('Run'), id: 'h', perWeek: 3, minimumVersion: 'Walk 10 minutes', ...habit }
  const g = {
    ...newGoal('Half marathon', NOW),
    id: 'g',
    status: 'funded' as const,
    rank: 0,
    why: ['Feel capable', ''],
    feeling: 'Proud',
    endResult: 'I finished in October.',
    target: { text: 'Run 10k', amount: 10, unit: 'km', due: '2027-04-01' },
    habits: [h],
  }
  return { ...emptyPlan('2026-12-23', NOW), goals: [g] }
}

describe('changing a habit', () => {
  it('replaces a habit, retiring the old one and keeping the trail', () => {
    const p = replaceHabit(plan({ focusMonth: '2027-01' }), 'g', 'h', 'Cycle 30 minutes', NOW)
    const [old, fresh] = p.goals[0].habits
    expect(old.retiredAt).toBe(NOW)
    expect(old.focusMonth).toBeUndefined()
    expect(fresh.action).toBe('Cycle 30 minutes')
    expect(fresh.focusMonth).toBe('2027-01')
    expect(fresh.history[0]).toMatchObject({ kind: 'replace', to: 'Cycle 30 minutes' })
  })
})

describe('cardNumber', () => {
  it('goes up by one with every redesign, whichever habit it was', () => {
    let p = plan()
    expect(cardNumber(p.goals[0])).toBe(1)
    p = resizeHabit(p, 'g', 'h', { perWeek: 2 }, 'shrink', NOW, 'scared')
    expect(cardNumber(p.goals[0])).toBe(2)
    p = replaceHabit(p, 'g', 'h', 'Cycle 30 minutes', NOW)
    expect(cardNumber(p.goals[0])).toBe(3)
  })

  it('does not count a check-in from an older plan that changed nothing', () => {
    const kept = { at: NOW, kind: 'keep' as const, from: 'Run', to: 'Run' }
    expect(cardNumber(plan({ history: [kept] }).goals[0])).toBe(1)
  })
})

describe('deck', () => {
  const second = { ...plan().goals[0], id: 'g2', title: 'Save $5,000', rank: 1 }

  it('is one card until another goal has a plan, with the first goal on top', () => {
    const one = plan()
    expect(buildDeck(one).map((c) => c.id)).toEqual(['g'])
    expect(buildDeck({ ...one, goals: [...one.goals, { ...second, habits: [] }] }).map((c) => c.id)).toEqual(['g'])
    expect(buildDeck({ ...one, goals: [second, ...one.goals] }).map((c) => c.id)).toEqual(['g', 'g2'])
  })

  it('puts a stamp card after its goal once a milestone is named', () => {
    const one = plan()
    const named = { ...one.goals[0], stampSteps: ['', 'Run 5 km'] }
    expect(buildDeck({ ...one, goals: [named, second] }).map((c) => c.id)).toEqual(['g', 'g-stamps', 'g2'])
    expect(buildDeck({ ...one, goals: [{ ...named, stampSteps: ['', ' '] }] }).map((c) => c.id)).toEqual(['g'])
  })

  it('puts the ideal self and hard moments behind the goals', () => {
    const p = setPillars(
      { ...plan(), deck: { values: [], proof: [], moments: ['quit'], ownMoments: [{ thought: 'I am too old', answer: '' }] } },
      [{ area: 'Money', score: 2, ideal: ['has six months of rent saved', ' '] }],
      NOW,
    )
    const [, ideal, quit, own, ...rest] = buildDeck(p)
    expect(ideal).toEqual({ id: 'ideal-0', kind: 'ideal', text: 'I’m someone who has six months of rent saved.' })
    expect(quit).toMatchObject({ id: 'moment-quit', kind: 'moment', thought: 'I want to quit.' })
    expect(own).toMatchObject({ id: 'moment-own-0', kind: 'moment', thought: 'I am too old' })
    expect(rest).toEqual([])
  })

  it('makes a card of the "I\'m someone who" lines an older plan wrote for a goal', () => {
    const one = plan()
    const goals = [{ ...one.goals[0], identity: ['runs in the rain', ' '] }]
    expect(buildDeck({ ...one, goals }).slice(1)).toEqual([
      { id: 'ideal-0', kind: 'ideal', text: 'I’m someone who runs in the rain.' },
    ])
  })

  it('keeps what older plans wrote about the person, after the goals', () => {
    const p: ZazenPlan = { ...plan(), deck: { values: ['Health first'], proof: ['Learned to swim'] } }
    expect(buildDeck(p).map((c) => c.id)).toEqual(['g', 'values', 'proof'])
  })
})

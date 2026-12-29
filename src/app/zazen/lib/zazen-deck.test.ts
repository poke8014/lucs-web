import { describe, expect, it } from 'vitest'
import { buildDeck } from './deck'
import { emptyPlan, newGoal, newHabit, replaceHabit } from './plan'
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
    identity: ['runs in the rain'],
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

  it('keeps what older plans wrote about the person, after the goals', () => {
    const p: ZazenPlan = { ...plan(), deck: { values: ['Health first'], proof: ['Learned to swim'] } }
    expect(buildDeck(p).map((c) => c.id)).toEqual(['g', 'values', 'proof'])
  })
})

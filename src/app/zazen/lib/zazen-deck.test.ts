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
  it('orders permanent cards, goal cards, then habits, and skips empty ones', () => {
    const base = plan()
    const p: ZazenPlan = {
      ...base,
      steps: { ...base.steps, stamps: 'done' },
      deck: { values: ['Health first'], proof: [] },
    }
    const cards = buildDeck(p)
    expect(cards.map((c) => c.head)).toEqual([
      'Start here',
      'What I stand for',
      'Half marathon',
      'Why: Half marathon',
      'Who I am becoming',
      '3 times a week',
      'Stamp card: Half marathon',
      'What earns a stamp',
    ])
    expect(cards[2].lines).toEqual(['I finished in October.', 'By April 1, 2027: Run 10k (10 km)'])
    expect(cards[3].lines).toEqual(['Feel capable', 'I want to feel proud.'])
    expect(cards[5].lines).toEqual(['Run', 'Worst day: Walk 10 minutes'])
    expect(cards[6]).toMatchObject({ stamps: true, lines: ['At ten: celebrate'] })
  })

  it('leaves the stamp card out until the paper run has started', () => {
    expect(buildDeck(plan()).some((c) => c.stamps || c.back)).toBe(false)
  })
})

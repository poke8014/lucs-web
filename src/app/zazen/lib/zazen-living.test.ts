import { describe, expect, it } from 'vitest'
import {
  buildDeck,
  closeTarget,
  cycleTick,
  keepHabit,
  missNudge,
  recordCheckIn,
  replaceHabit,
  ticksInWeek,
  weekDates,
  wheelDelta,
} from './living'
import { emptyPlan, newGoal, newHabit } from './plan'
import type { CheckInRecord, Habit, ZazenPlan } from './types'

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

function weekly(period: string, done: number, planned = 3): CheckInRecord {
  return { id: period, type: 'weekly', period, completedAt: NOW, answers: {}, habits: [{ habitId: 'h', done, planned }] }
}

describe('ticks', () => {
  it('cycles a day through done, minimum and empty', () => {
    let p = cycleTick(plan(), 'h', '2027-01-05')
    expect(p.ticks).toEqual([{ habitId: 'h', date: '2027-01-05', kind: 'full' }])
    p = cycleTick(p, 'h', '2027-01-05')
    expect(p.ticks).toEqual([{ habitId: 'h', date: '2027-01-05', kind: 'minimum' }])
    p = cycleTick(p, 'h', '2027-01-05')
    expect(p.ticks).toEqual([])
  })

  it('counts a Monday-to-Sunday week', () => {
    let p = plan()
    for (const d of ['2027-01-03', '2027-01-04', '2027-01-06', '2027-01-10', '2027-01-11']) p = cycleTick(p, 'h', d)
    expect(ticksInWeek(p, 'h', '2027-01-04')).toBe(3)
    expect(weekDates('2027-01-06')).toEqual([
      '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10',
    ])
  })
})

describe('never miss twice nudge', () => {
  it('flags a daily habit missed yesterday after earlier ticks', () => {
    let p = plan({ perWeek: 7 })
    p = cycleTick(p, 'h', '2027-01-03')
    expect(missNudge(p, p.goals[0].habits[0], '2027-01-06')).toBe('yesterday')
    p = cycleTick(p, 'h', '2027-01-06')
    expect(missNudge(p, p.goals[0].habits[0], '2027-01-06')).toBeNull()
  })

  it('stays quiet for someone who does not use daily ticks', () => {
    const p = plan({ perWeek: 7 })
    expect(missNudge(p, p.goals[0].habits[0], '2027-01-06')).toBeNull()
  })

  it('flags a zero week until something is ticked this week', () => {
    let p = recordCheckIn(plan(), weekly('2027-01-04', 0))
    expect(missNudge(p, p.goals[0].habits[0], '2027-01-12')).toBe('last_week')
    p = cycleTick(p, 'h', '2027-01-12')
    expect(missNudge(p, p.goals[0].habits[0], '2027-01-12')).toBeNull()
  })
})

describe('check-ins', () => {
  it('replaces an earlier review of the same period', () => {
    let p = recordCheckIn(plan(), weekly('2027-01-04', 1))
    p = recordCheckIn(p, weekly('2027-01-04', 3))
    expect(p.checkIns).toHaveLength(1)
    expect(p.checkIns[0].habits![0].done).toBe(3)
  })

  it('replaces a habit, retiring the old one and keeping the trail', () => {
    const p = replaceHabit(plan({ focusMonth: '2027-01' }), 'g', 'h', 'Cycle 30 minutes', NOW)
    const [old, fresh] = p.goals[0].habits
    expect(old.retiredAt).toBe(NOW)
    expect(old.focusMonth).toBeUndefined()
    expect(fresh.action).toBe('Cycle 30 minutes')
    expect(fresh.focusMonth).toBe('2027-01')
    expect(fresh.history[0]).toMatchObject({ kind: 'replace', to: 'Cycle 30 minutes' })
  })

  it('logs a keep decision', () => {
    const p = keepHabit(plan(), 'g', 'h', NOW)
    expect(p.goals[0].habits[0].history[0]).toMatchObject({ kind: 'keep' })
  })

  it('files a scored target and sets the next one', () => {
    const next = { text: 'Run 15k', amount: 15, unit: 'km', due: '2027-06-30' }
    const p = closeTarget(plan(), 'g', 'partly', next)
    expect(p.goals[0].pastTargets).toEqual([
      { text: 'Run 10k', amount: 10, unit: 'km', due: '2027-04-01', result: 'partly' },
    ])
    expect(p.goals[0].target).toEqual(next)
    expect(closeTarget(plan(), 'g', 'hit').goals[0].target).toBeUndefined()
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
    expect(cards[6]).toMatchObject({ stamps: true, lines: ['At ten: celebrate with the group'] })
  })

  it('leaves the stamp card out until the paper run has started', () => {
    expect(buildDeck(plan()).some((c) => c.stamps || c.back)).toBe(false)
  })
})

describe('half-year wheel', () => {
  it('compares by area name and skips unscored or new areas', () => {
    const before = [
      { area: 'Health', score: 4 },
      { area: 'Money', score: 3 },
      { area: 'Fun', score: 0 },
    ]
    const after = [
      { area: 'Health', score: 6 },
      { area: 'Money', score: 2 },
      { area: 'Fun', score: 5 },
      { area: 'Garden', score: 7 },
    ]
    expect(wheelDelta(before, after)).toEqual([
      { area: 'Health', before: 4, after: 6, delta: 2 },
      { area: 'Money', before: 3, after: 2, delta: -1 },
    ])
  })
})

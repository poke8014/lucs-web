import { describe, expect, it } from 'vitest'
import { newGoal, newHabit } from './plan'
import {
  describeHabit,
  growOptions,
  lowestAreas,
  rescaleTarget,
  roundNice,
  shrinkOptions,
  synergyClusters,
  synergyDegree,
  targetFollowsHabit,
  weeklyVolume,
} from './rules'
import type { Goal, Habit } from './types'

const NOW = '2026-12-23T12:00:00.000Z'

function habit(patch: Partial<Habit>): Habit {
  return { ...newHabit('Save'), ...patch }
}

describe('habit size', () => {
  it('weekly volume is amount x sessions, amount defaulting to 1', () => {
    expect(weeklyVolume({ amount: 125, perWeek: 1 })).toBe(125)
    expect(weeklyVolume({ perWeek: 5 })).toBe(5)
  })

  it('rescales the target with the weekly volume (125 -> 75 a week: 1500 -> 900)', () => {
    const target = { text: 'Emergency fund', amount: 1500, unit: '€', due: '2027-03-31' }
    const out = rescaleTarget(target, { amount: 125, perWeek: 1 }, { amount: 75, perWeek: 1 })
    expect(out.amount).toBe(900)
    expect(out.text).toBe('Emergency fund')
  })

  it('rescales when sessions per week change and leaves amount-less targets alone', () => {
    const target = { text: 'Cook at home', amount: 60, due: '2027-03-31' }
    expect(rescaleTarget(target, { perWeek: 5 }, { perWeek: 4 }).amount).toBe(50)
    const noAmount = { text: 'Run a 10k', due: '2027-03-31' }
    expect(rescaleTarget(noAmount, { perWeek: 3 }, { perWeek: 2 })).toBe(noAmount)
  })

  it('rounds to whole units, and to fives above 20, never below 1', () => {
    expect(roundNice(93.75)).toBe(95)
    expect(roundNice(62.5)).toBe(65)
    expect(roundNice(2.25)).toBe(2)
    expect(roundNice(0.3)).toBe(1)
    expect(roundNice(33, 'ceil')).toBe(35)
  })

  it('offers only strictly smaller shrink options', () => {
    const h = habit({ amount: 125, unit: '€', perWeek: 5, minimumVersion: 'Transfer 20 €' })
    const opts = shrinkOptions(h)
    expect(opts.map((o) => o.patch)).toEqual([
      { amount: 95 },
      { amount: 65 },
      { perWeek: 4 },
      { perWeek: 3 },
      { action: 'Transfer 20 €', amount: undefined, unit: undefined },
    ])
    for (const o of opts) {
      const next = { ...h, ...o.patch }
      if (o.id !== 'minimum') expect(weeklyVolume(next)).toBeLessThan(weeklyVolume(h))
    }
  })

  it('has nothing to shrink for a once-a-week habit with no amount or minimum', () => {
    expect(shrinkOptions(habit({ perWeek: 1 }))).toEqual([])
  })

  it('drops duplicate shrink options', () => {
    // 2x a week: minus one and halved are both 1
    expect(shrinkOptions(habit({ perWeek: 2 })).map((o) => o.patch)).toEqual([{ perWeek: 1 }])
  })

  it('offers bigger versions, capped at 7 sessions a week', () => {
    expect(growOptions(habit({ amount: 30, perWeek: 7 })).map((o) => o.patch)).toEqual([
      { amount: 35 },
      { amount: 40 },
    ])
    expect(growOptions(habit({ perWeek: 3 })).map((o) => o.patch)).toEqual([{ perWeek: 4 }])
  })

  it('describes a habit in one line', () => {
    expect(describeHabit({ action: 'Transfer', amount: 75, unit: '$', perWeek: 1 })).toBe(
      'Transfer, $75 each time, once a week',
    )
    expect(describeHabit({ action: 'Transfer', amount: 75, unit: '€', perWeek: 1 })).toBe(
      'Transfer, 75 € each time, once a week',
    )
    expect(describeHabit({ action: ' ', perWeek: 7 })).toBe('Unnamed habit, every day')
  })

  it('lets the target follow the habit only when it is the goal’s one sized habit', () => {
    const h = habit({ amount: 125 })
    const goal: Goal = {
      ...newGoal('Save', NOW),
      target: { text: 'Fund', amount: 1500, due: '2027-03-31' },
      habits: [h],
    }
    expect(targetFollowsHabit(goal, h)).toBe(true)
    expect(targetFollowsHabit({ ...goal, habits: [h, habit({})] }, h)).toBe(false)
    expect(targetFollowsHabit({ ...goal, target: { text: 'x', due: '2027-03-31' } }, h)).toBe(false)
  })
})

describe('choosing', () => {
  function g(id: string, helps: string[] = []): Goal {
    return { ...newGoal(id, NOW), id, helps }
  }

  it('finds clusters of goals that feed each other', () => {
    const goals = [g('a', ['b']), g('b'), g('c', ['b', 'ghost']), g('d')]
    expect(synergyClusters(goals)).toEqual([['a', 'b', 'c']])
  })

  it('counts partners in both directions once', () => {
    const goals = [g('a', ['b']), g('b', ['a']), g('c', ['a'])]
    expect(synergyDegree(goals[0], goals)).toBe(2)
    expect(synergyDegree(goals[2], goals)).toBe(1)
  })

  it('lists the lowest-rated areas first', () => {
    const snap = {
      takenAt: NOW,
      ratings: [
        { area: 'Health', score: 4 },
        { area: 'Work', score: 8 },
        { area: 'Money', score: 3 },
        { area: 'Fun', score: 0 },
      ],
    }
    expect(lowestAreas(snap)).toEqual(['Money', 'Health'])
    expect(lowestAreas(undefined)).toEqual([])
  })

  it('calls nothing low when only one area is scored, or all are the same', () => {
    const rate = (...scores: number[]) => ({ takenAt: NOW, ratings: scores.map((score, i) => ({ area: `${i}`, score })) })
    expect(lowestAreas(rate(9, 0, 0))).toEqual([])
    expect(lowestAreas(rate(7, 7, 7))).toEqual([])
    expect(lowestAreas(rate(7, 7, 8))).toEqual(['0', '1'])
  })
})

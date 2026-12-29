import { describe, expect, it } from 'vitest'
import { newGoal } from './plan'
import { keptWeekSpots, weeksUntil } from './stamps'

const goal = (n: number) => ({
  ...newGoal('Save', '2026-12-24T12:00:00.000Z'),
  stampSteps: Array.from({ length: n }, (_, i) => `Step ${i + 1}`),
})

describe('stamp card', () => {
  it('leaves every spot after the first to kept weeks', () => {
    expect(keptWeekSpots(goal(0))).toBe(9)
  })

  it('leaves none when every spot is named', () => {
    expect(keptWeekSpots(goal(12))).toBe(0)
  })

  it('ignores blank steps', () => {
    expect(keptWeekSpots({ ...goal(1), stampSteps: ['  ', 'Real'] })).toBe(8)
  })

  it('counts whole weeks and never goes negative', () => {
    expect(weeksUntil('2027-01-01', '2027-04-01')).toBe(12)
    expect(weeksUntil('2027-04-01', '2027-01-01')).toBe(0)
  })
})

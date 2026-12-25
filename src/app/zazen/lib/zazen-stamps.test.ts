import { describe, expect, it } from 'vitest'
import { newGoal } from './plan'
import { keptWeekSpots, STAMP_COUNT, stampLines, weeksUntil } from './stamps'

const goal = (n: number) => ({
  ...newGoal('Save', '2026-12-24T12:00:00.000Z'),
  stampSteps: Array.from({ length: n }, (_, i) => `Step ${i + 1}`),
})

describe('stamp card', () => {
  it('starts with the cards themselves and leaves the rest to kept weeks', () => {
    expect(stampLines(goal(0))).toEqual(['1. Wrote my cards', '2 to 10. A week I kept my habits'])
    expect(keptWeekSpots(goal(0))).toBe(9)
  })

  it('numbers the last single spot and drops the line when every spot is named', () => {
    expect(stampLines(goal(8)).at(-1)).toBe('10. A week I kept my habits')
    expect(stampLines(goal(9))).toHaveLength(STAMP_COUNT)
    expect(stampLines(goal(12))).toHaveLength(STAMP_COUNT)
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

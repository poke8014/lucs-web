import { describe, expect, it } from 'vitest'
import { planStartFor, planYearFor } from './dates'
import { emptyPlan } from './plan'

describe('plan year', () => {
  it('planning in December plans next year from January 1', () => {
    expect(planYearFor('2026-12-23')).toBe(2027)
    expect(planStartFor('2026-12-23')).toBe('2027-01-01')
    const p = emptyPlan('2026-12-23', '2026-12-23T12:00:00.000Z')
    expect(p.year).toBe(2027)
    expect(p.startDate).toBe('2027-01-01')
  })

  it('planning mid-year starts today', () => {
    expect(planYearFor('2027-03-10')).toBe(2027)
    expect(planStartFor('2027-03-10')).toBe('2027-03-10')
  })
})

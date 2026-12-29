import { describe, expect, it } from 'vitest'
import { formatDay, formatTime, planYearFor } from './dates'
import { emptyPlan } from './plan'

describe('plan year', () => {
  it('planning in December plans next year, and starts today', () => {
    expect(planYearFor('2026-12-23')).toBe(2027)
    const p = emptyPlan('2026-12-23', '2026-12-23T12:00:00.000Z')
    expect(p.year).toBe(2027)
    expect(p.startDate).toBe('2026-12-23')
  })

  it('planning mid-year plans that year', () => {
    expect(planYearFor('2027-03-10')).toBe(2027)
  })
})

describe('the first time, in words', () => {
  it('names the weekday, and reads the clock', () => {
    expect(formatDay('2027-01-04')).toBe('Monday, January 4')
    expect(['07:05', '00:30', '12:00', '18:00'].map(formatTime)).toEqual(['7:05 am', '12:30 am', '12:00 pm', '6:00 pm'])
  })
})

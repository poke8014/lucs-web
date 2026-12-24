import { describe, expect, it } from 'vitest'
import { planStartFor, planYearFor, weekStart } from './dates'
import { emptyPlan } from './plan'
import {
  checkInStatus,
  periodDue,
  periodFor,
  periodLabel,
  periodLastDay,
  periodToRecord,
  prevPeriod,
} from './periods'
import type { CheckInRecord, CheckInType, ZazenPlan } from './types'

const NOW = '2026-12-23T12:00:00.000Z'

// Planned on Dec 23 for 2027: starts Friday, January 1. Reviews on Sunday.
function plan(patch: Partial<ZazenPlan> = {}): ZazenPlan {
  return { ...emptyPlan('2026-12-23', NOW), ...patch }
}

function done(type: CheckInType, period: string): CheckInRecord {
  return { id: `${type}-${period}`, type, period, completedAt: NOW, answers: {} }
}

describe('plan year', () => {
  it('planning in December plans next year from January 1', () => {
    expect(planYearFor('2026-12-23')).toBe(2027)
    expect(planStartFor('2026-12-23')).toBe('2027-01-01')
    const p = plan()
    expect(p.year).toBe(2027)
    expect(p.startDate).toBe('2027-01-01')
  })

  it('planning mid-year starts today', () => {
    expect(planYearFor('2027-03-10')).toBe(2027)
    expect(planStartFor('2027-03-10')).toBe('2027-03-10')
  })
})

describe('periods', () => {
  it('keys weeks by their Monday, across a year boundary', () => {
    expect(weekStart('2027-01-03')).toBe('2026-12-28') // Sunday
    expect(weekStart('2026-12-28')).toBe('2026-12-28') // Monday
    expect(periodFor('weekly', '2027-01-01')).toBe('2026-12-28')
  })

  it('keys months, quarters and halves', () => {
    expect(periodFor('monthly', '2027-02-14')).toBe('2027-02')
    expect(periodFor('quarterly', '2027-04-01')).toBe('2027-Q2')
    expect(periodFor('halfyear', '2027-06-30')).toBe('2027-H1')
    expect(periodFor('halfyear', '2027-07-01')).toBe('2027-H2')
  })

  it('knows the last day of each period, leap years included', () => {
    expect(periodLastDay('monthly', '2028-02')).toBe('2028-02-29')
    expect(periodLastDay('quarterly', '2027-Q1')).toBe('2027-03-31')
    expect(periodLastDay('quarterly', '2027-Q4')).toBe('2027-12-31')
    expect(periodLastDay('halfyear', '2027-H1')).toBe('2027-06-30')
    expect(periodLastDay('weekly', '2026-12-28')).toBe('2027-01-03')
  })

  it('steps back across year boundaries', () => {
    expect(prevPeriod('monthly', '2027-01')).toBe('2026-12')
    expect(prevPeriod('quarterly', '2027-Q1')).toBe('2026-Q4')
    expect(prevPeriod('halfyear', '2027-H1')).toBe('2026-H2')
    expect(prevPeriod('weekly', '2027-01-04')).toBe('2026-12-28')
  })

  it('puts the weekly due date on the review weekday', () => {
    expect(periodDue('weekly', '2027-01-04', { reviewDay: 0, reviewTime: '18:00' })).toBe('2027-01-10')
    expect(periodDue('weekly', '2027-01-04', { reviewDay: 3, reviewTime: '18:00' })).toBe('2027-01-06')
  })

  it('labels periods', () => {
    expect(periodLabel('weekly', '2027-01-04')).toBe('Week of Jan 4')
    expect(periodLabel('monthly', '2027-01')).toBe('January 2027')
    expect(periodLabel('quarterly', '2027-Q1')).toBe('Q1 2027')
    expect(periodLabel('halfyear', '2027-H2')).toBe('Second half of 2027')
  })
})

describe('check-in windows', () => {
  it('before the plan starts, points at the first review that counts', () => {
    expect(checkInStatus(plan(), 'weekly', '2026-12-23')).toEqual({
      type: 'weekly',
      period: '2026-12-28',
      due: '2027-01-03',
      state: 'upcoming',
    })
    expect(checkInStatus(plan(), 'monthly', '2026-12-23')).toMatchObject({
      period: '2027-01',
      state: 'upcoming',
    })
  })

  it('opens the weekly review the day before it is due', () => {
    expect(checkInStatus(plan(), 'weekly', '2027-01-02')).toMatchObject({
      period: '2026-12-28',
      state: 'open',
    })
  })

  it('keeps last week open for two days, then lets it go', () => {
    expect(checkInStatus(plan(), 'weekly', '2027-01-05')).toMatchObject({
      period: '2026-12-28',
      state: 'open',
    })
    expect(checkInStatus(plan(), 'weekly', '2027-01-06')).toMatchObject({
      period: '2027-01-04',
      due: '2027-01-10',
      state: 'upcoming',
    })
  })

  it('a finished review stays finished', () => {
    const p = plan({ checkIns: [done('weekly', '2026-12-28')] })
    expect(checkInStatus(p, 'weekly', '2027-01-03')).toMatchObject({ state: 'done' })
    expect(checkInStatus(p, 'weekly', '2027-01-05')).toMatchObject({
      period: '2027-01-04',
      state: 'upcoming',
    })
  })

  it('a mid-week review day whose window passed points at next week', () => {
    const p = plan({ settings: { reviewDay: 3, reviewTime: '18:00' } })
    expect(checkInStatus(p, 'weekly', '2027-01-09')).toMatchObject({
      period: '2027-01-11',
      due: '2027-01-13',
      state: 'upcoming',
    })
  })

  it('opens month, quarter and half-year reviews near their ends', () => {
    expect(checkInStatus(plan(), 'monthly', '2027-01-29')).toMatchObject({ period: '2027-01', state: 'open' })
    expect(checkInStatus(plan(), 'monthly', '2027-02-05')).toMatchObject({ period: '2027-01', state: 'open' })
    expect(checkInStatus(plan(), 'monthly', '2027-02-09')).toMatchObject({ period: '2027-02', state: 'upcoming' })
    expect(checkInStatus(plan(), 'quarterly', '2027-01-02')).toMatchObject({ period: '2027-Q1', state: 'upcoming' })
    expect(checkInStatus(plan(), 'quarterly', '2027-04-10')).toMatchObject({ period: '2027-Q1', state: 'open' })
    expect(checkInStatus(plan(), 'halfyear', '2027-06-25')).toMatchObject({ period: '2027-H1', state: 'open' })
  })

  it('a review opened by hand records against the open period, else today’s', () => {
    expect(periodToRecord(plan(), 'weekly', '2027-01-05')).toBe('2026-12-28')
    expect(periodToRecord(plan(), 'weekly', '2027-01-06')).toBe('2027-01-04')
  })
})

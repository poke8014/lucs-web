// Check-in periods and when each review is open. Spec table:
// planning/zazen/specs/solo-planner.md -> Check-ins

import {
  addDays,
  dayInWeek,
  daysBetween,
  halfEnd,
  halfKey,
  lastDayOfMonth,
  monthEnd,
  monthKey,
  quarterEnd,
  quarterKey,
  weekStart,
} from './dates'
import type { CheckInType, DateString, PlanSettings, ZazenPlan } from './types'

export const CHECK_IN_TYPES: CheckInType[] = ['weekly', 'monthly', 'quarterly', 'halfyear']

export const CHECK_IN_LABELS: Record<CheckInType, string> = {
  weekly: 'Weekly review',
  monthly: 'Monthly check-in',
  quarterly: 'Quarterly reset',
  halfyear: 'Half-year look back',
}

/** Days before the due date a review opens, and days after it stays open. */
export const WINDOWS: Record<CheckInType, { before: number; after: number }> = {
  weekly: { before: 1, after: 2 },
  monthly: { before: 3, after: 7 },
  quarterly: { before: 7, after: 14 },
  halfyear: { before: 7, after: 21 },
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** The period key a date falls in. Weeks are keyed by their Monday. */
export function periodFor(type: CheckInType, date: DateString): string {
  switch (type) {
    case 'weekly':
      return weekStart(date)
    case 'monthly':
      return monthKey(date)
    case 'quarterly':
      return quarterKey(date)
    case 'halfyear':
      return halfKey(date)
  }
}

/** First calendar day of a period. */
export function periodStart(type: CheckInType, period: string): DateString {
  switch (type) {
    case 'weekly':
      return period
    case 'monthly':
      return `${period}-01`
    case 'quarterly': {
      const [y, q] = period.split('-Q').map(Number)
      return `${y}-${pad((q - 1) * 3 + 1)}-01`
    }
    case 'halfyear': {
      const [y, h] = period.split('-H').map(Number)
      return h === 1 ? `${y}-01-01` : `${y}-07-01`
    }
  }
}

/** Last calendar day of a period. */
export function periodLastDay(type: CheckInType, period: string): DateString {
  const start = periodStart(type, period)
  switch (type) {
    case 'weekly':
      return addDays(start, 6)
    case 'monthly':
      return monthEnd(start)
    case 'quarterly':
      return quarterEnd(start)
    case 'halfyear':
      return halfEnd(start)
  }
}

/** When the review for a period is due: the review weekday for weeks, the last day otherwise. */
export function periodDue(type: CheckInType, period: string, settings: PlanSettings): DateString {
  if (type === 'weekly') return dayInWeek(period, settings.reviewDay)
  return periodLastDay(type, period)
}

export function nextPeriod(type: CheckInType, period: string): string {
  return periodFor(type, addDays(periodLastDay(type, period), 1))
}

export function prevPeriod(type: CheckInType, period: string): string {
  return periodFor(type, addDays(periodStart(type, period), -1))
}

export function isDone(plan: ZazenPlan, type: CheckInType, period: string): boolean {
  return plan.checkIns.some((c) => c.type === type && c.period === period)
}

export interface CheckInStatus {
  type: CheckInType
  period: string
  due: DateString
  state: 'open' | 'done' | 'upcoming'
}

/**
 * Where a review type stands today. An unfinished review from the period that
 * just ended takes precedence while its window is still open. Periods due
 * before the plan's start date never open.
 */
export function checkInStatus(
  plan: ZazenPlan,
  type: CheckInType,
  today: DateString,
): CheckInStatus {
  const { before, after } = WINDOWS[type]
  const due = (p: string) => periodDue(type, p, plan.settings)
  const startsInTime = (p: string) => due(p) >= plan.startDate

  const cur = periodFor(type, today)
  const prev = prevPeriod(type, cur)
  if (startsInTime(prev) && !isDone(plan, type, prev) && daysBetween(due(prev), today) <= after) {
    return { type, period: prev, due: due(prev), state: 'open' }
  }

  if (isDone(plan, type, cur)) return { type, period: cur, due: due(cur), state: 'done' }

  const curDue = due(cur)
  if (startsInTime(cur)) {
    const lead = daysBetween(today, curDue) // positive before the due date
    if (lead <= before && -lead <= after) return { type, period: cur, due: curDue, state: 'open' }
    if (lead > before) return { type, period: cur, due: curDue, state: 'upcoming' }
  }

  // Window passed (or this period predates the plan): point at the next one that counts.
  let next = nextPeriod(type, cur)
  while (!startsInTime(next)) next = nextPeriod(type, next)
  return { type, period: next, due: due(next), state: 'upcoming' }
}

export function allCheckInStatuses(plan: ZazenPlan, today: DateString): CheckInStatus[] {
  return CHECK_IN_TYPES.map((t) => checkInStatus(plan, t, today))
}

/** The period a review opened by hand records against: the open one, else today's. */
export function periodToRecord(plan: ZazenPlan, type: CheckInType, today: DateString): string {
  const s = checkInStatus(plan, type, today)
  return s.state === 'open' ? s.period : periodFor(type, today)
}

/** "Week of Jan 4", "January 2027", "Q1 2027", "First half of 2027" */
export function periodLabel(type: CheckInType, period: string): string {
  switch (type) {
    case 'weekly': {
      const d = new Date(`${period}T00:00:00Z`)
      const md = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
      return `Week of ${md}`
    }
    case 'monthly': {
      const d = new Date(`${period}-01T00:00:00Z`)
      return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    }
    case 'quarterly': {
      const [y, q] = period.split('-Q')
      return `Q${q} ${y}`
    }
    case 'halfyear': {
      const [y, h] = period.split('-H')
      return `${h === '1' ? 'First' : 'Second'} half of ${y}`
    }
  }
}

/** Months (`YYYY-MM`) whose last day falls in the given quarter, for summaries. */
export function monthsOfQuarter(period: string): string[] {
  const start = periodStart('quarterly', period)
  const [y, m] = start.split('-').map(Number)
  return [0, 1, 2].map((i) => lastDayOfMonth(y, m + i).slice(0, 7))
}

// Calendar-date helpers. Plans deal in local calendar days (`YYYY-MM-DD`), so
// all arithmetic happens on UTC midnights: no time zones, no DST surprises.

import type { DateString } from './types'

const DAY_MS = 86_400_000

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function parts(date: DateString): [number, number, number] {
  const [y, m, d] = date.split('-').map(Number)
  return [y, m, d]
}

function toUtc(date: DateString): number {
  const [y, m, d] = parts(date)
  return Date.UTC(y, m - 1, d)
}

function fromUtc(ms: number): DateString {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

export function isDateString(value: unknown): value is DateString {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

/** The local calendar date of a JS Date. */
export function toDateString(d: Date): DateString {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(date: DateString, days: number): DateString {
  return fromUtc(toUtc(date) + days * DAY_MS)
}

/** b - a, in whole days. */
export function daysBetween(a: DateString, b: DateString): number {
  return Math.round((toUtc(b) - toUtc(a)) / DAY_MS)
}

/** 0 = Sunday ... 6 = Saturday. */
export function weekday(date: DateString): number {
  return new Date(toUtc(date)).getUTCDay()
}

/** Monday of the Monday-to-Sunday week containing `date`. */
export function weekStart(date: DateString): DateString {
  const offset = (weekday(date) + 6) % 7
  return addDays(date, -offset)
}

/** The date in `date`'s Monday-to-Sunday week that falls on `day` (0 = Sunday). */
export function dayInWeek(date: DateString, day: number): DateString {
  return addDays(weekStart(date), (day + 6) % 7)
}

export function monthKey(date: DateString): string {
  return date.slice(0, 7)
}

export function lastDayOfMonth(year: number, month: number): DateString {
  // month is 1-12; day 0 of the next month is the last day of this one
  return fromUtc(Date.UTC(year, month, 0))
}

export function monthEnd(date: DateString): DateString {
  const [y, m] = parts(date)
  return lastDayOfMonth(y, m)
}

export function quarterOf(date: DateString): number {
  return Math.floor((parts(date)[1] - 1) / 3) + 1
}

export function quarterKey(date: DateString): string {
  return `${parts(date)[0]}-Q${quarterOf(date)}`
}

export function quarterEnd(date: DateString): DateString {
  return lastDayOfMonth(parts(date)[0], quarterOf(date) * 3)
}

export function halfKey(date: DateString): string {
  const [y, m] = parts(date)
  return `${y}-H${m <= 6 ? 1 : 2}`
}

export function halfEnd(date: DateString): DateString {
  const [y, m] = parts(date)
  return m <= 6 ? `${y}-06-30` : `${y}-12-31`
}

/** Planning in December means planning next year. */
export function planYearFor(today: DateString): number {
  const [y, m] = parts(today)
  return m === 12 ? y + 1 : y
}

/** A plan made in December starts on January 1; otherwise it starts today. */
export function planStartFor(today: DateString): DateString {
  const year = planYearFor(today)
  return year > parts(today)[0] ? `${year}-01-01` : today
}

const SHORT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const LONG = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "Sun, Jan 3" */
export function formatShort(date: DateString): string {
  return SHORT.format(new Date(toUtc(date)))
}

/** "January 3, 2027" */
export function formatLong(date: DateString): string {
  return LONG.format(new Date(toUtc(date)))
}

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' })

/** `YYYY-MM` -> "January" */
export function formatMonth(month: string): string {
  return MONTH.format(new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1)))
}

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

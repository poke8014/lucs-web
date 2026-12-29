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

export function monthKey(date: DateString): string {
  return date.slice(0, 7)
}

/** Planning in December means planning next year. */
export function planYearFor(today: DateString): number {
  const [y, m] = parts(today)
  return m === 12 ? y + 1 : y
}

const LONG = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "January 3, 2027" */
export function formatLong(date: DateString): string {
  return LONG.format(new Date(toUtc(date)))
}

const DAY = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })

/** "Monday, January 4" */
export function formatDay(date: DateString): string {
  return DAY.format(new Date(toUtc(date)))
}

/** "07:30" -> "7:30 am" */
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`
}

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' })

/** `YYYY-MM` -> "January" */
export function formatMonth(month: string): string {
  return MONTH.format(new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1)))
}

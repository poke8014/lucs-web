// Check-in reminders as a calendar file (RFC 5545). No backend, no push: the
// person imports it once and their calendar does the reminding.

import { addDays, halfEnd, monthEnd, quarterEnd, weekday } from './dates'
import type { CheckInType, DateString, PlanSettings } from './types'

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']

interface EventSpec {
  type: CheckInType
  summary: string
  minutes: number
  first: DateString
  rrule: string
}

/** Escape TEXT values: backslash, semicolon, comma, newline. */
export function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** Fold content lines longer than 75 octets (continuation lines start with a space). */
export function foldLine(line: string): string {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const out: string[] = []
  let current = ''
  let size = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    const limit = out.length === 0 ? 75 : 74
    if (size + n > limit) {
      out.push(current)
      current = ch
      size = n
    } else {
      current += ch
      size += n
    }
  }
  out.push(current)
  return out.join('\r\n ')
}

function compactDate(d: DateString): string {
  return d.replace(/-/g, '')
}

function stamp(iso: string): string {
  return iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

/** First date on or after `from` that falls on weekday `day` (0 = Sunday). */
export function firstWeekdayOnOrAfter(from: DateString, day: number): DateString {
  return addDays(from, (day - weekday(from) + 7) % 7)
}

export function checkInEvents(startDate: DateString, settings: PlanSettings): EventSpec[] {
  return [
    {
      type: 'weekly',
      summary: 'Zazen weekly review',
      minutes: 15,
      first: firstWeekdayOnOrAfter(startDate, settings.reviewDay),
      rrule: `FREQ=WEEKLY;BYDAY=${BYDAY[settings.reviewDay]}`,
    },
    {
      type: 'monthly',
      summary: 'Zazen monthly check-in',
      minutes: 30,
      first: monthEnd(startDate),
      rrule: 'FREQ=MONTHLY;BYMONTHDAY=-1',
    },
    {
      type: 'quarterly',
      summary: 'Zazen quarterly reset',
      minutes: 45,
      first: quarterEnd(startDate),
      rrule: 'FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=-1',
    },
    {
      type: 'halfyear',
      summary: 'Zazen half-year look back',
      minutes: 60,
      first: halfEnd(startDate),
      rrule: 'FREQ=MONTHLY;INTERVAL=6;BYMONTHDAY=-1',
    },
  ]
}

export interface IcsInput {
  startDate: DateString
  settings: PlanSettings
  /** Site origin for the links back, e.g. "https://lucttang.dev". */
  origin: string
  /** `Date.toISOString()` of the moment the file is made. */
  now: string
}

export function buildIcs({ startDate, settings, origin, now }: IcsInput): string {
  const time = settings.reviewTime.replace(':', '') + '00'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//lucttang.dev//Zazen//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Zazen check-ins',
  ]
  for (const e of checkInEvents(startDate, settings)) {
    const url = `${origin}/zazen/check-in?type=${e.type}`
    lines.push(
      'BEGIN:VEVENT',
      `UID:zazen-${e.type}-${compactDate(startDate)}@lucttang.dev`,
      `DTSTAMP:${stamp(now)}`,
      // Floating local time: the review happens at this clock time wherever you are.
      `DTSTART:${compactDate(e.first)}T${time}`,
      `DURATION:PT${e.minutes}M`,
      `RRULE:${e.rrule}`,
      `SUMMARY:${escapeText(e.summary)}`,
      `DESCRIPTION:${escapeText(`Open it here: ${url}`)}`,
      `URL:${url}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeText(e.summary)}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(foldLine).join('\r\n') + '\r\n'
}

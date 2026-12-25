// The paper stamp card: ten spots, stamped by a friend at a hangout. The app
// helps fill it in; it never counts the stamps. Pure logic.
// Reasons and sources: planning/zazen/group-rewards.md

import { daysBetween } from './dates'
import type { DateString, Goal } from './types'

export const STAMP_COUNT = 10

/** The first stamp is for writing the cards, so nobody starts from an empty card. */
export const FIRST_STAMP = 'Wrote my cards'

/** Spots left for the person's own steps and kept weeks. */
export const OPEN_SPOTS = STAMP_COUNT - 1

export const KEPT_WEEK = 'A week I kept my habits'

export function namedSteps(goal: Goal): string[] {
  return (goal.stampSteps ?? []).map((s) => s.trim()).filter(Boolean).slice(0, OPEN_SPOTS)
}

/** How many spots are left for kept weeks. */
export function keptWeekSpots(goal: Goal): number {
  return OPEN_SPOTS - namedSteps(goal).length
}

/** What each stamp is for, numbered, with the kept weeks folded into one line. */
export function stampLines(goal: Goal): string[] {
  const lines = [FIRST_STAMP, ...namedSteps(goal)].map((s, i) => `${i + 1}. ${s}`)
  const from = lines.length + 1
  if (from > STAMP_COUNT) return lines
  const spots = from === STAMP_COUNT ? `${from}` : `${from} to ${STAMP_COUNT}`
  return [...lines, `${spots}. ${KEPT_WEEK}`]
}

/** Whole weeks between starting and the target date, to see if the kept weeks fit. */
export function weeksUntil(start: DateString, due: DateString): number {
  return Math.max(0, Math.floor(daysBetween(start, due) / 7))
}

/** Things to do together, not prizes. */
export const CELEBRATION_IDEAS = [
  'The group cooks me dinner',
  'I pick the next hangout',
  'I show the group what I made or learned',
  'Everyone tries my new thing for an evening',
  'A toast: each person says what they saw me do',
  'A day trip together',
  'I keep the group trophy until the next full card',
  'We add a photo to the group album',
]

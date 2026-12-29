// The paper stamp card: ten spots, stamped by the person or a friend. The app
// helps fill it in; it never counts the stamps. Pure logic.
// Reasons and sources: planning/zazen/group-rewards.md

import { daysBetween } from './dates'
import type { DateString, Goal } from './types'

export const STAMP_COUNT = 10

/** Spots left for named steps and kept weeks. The first is for writing the card, so nobody starts from an empty one. */
export const OPEN_SPOTS = STAMP_COUNT - 1

export const KEPT_WEEK = 'A week I kept my habits'

export function namedSteps(goal: Goal): string[] {
  return (goal.stampSteps ?? []).map((s) => s.trim()).filter(Boolean).slice(0, OPEN_SPOTS)
}

/** How many spots are left for kept weeks. */
export function keptWeekSpots(goal: Goal): number {
  return OPEN_SPOTS - namedSteps(goal).length
}

/** Whole weeks between starting and the target date, to see if the kept weeks fit. */
export function weeksUntil(start: DateString, due: DateString): number {
  return Math.max(0, Math.floor(daysBetween(start, due) / 7))
}

/** Things to do, not prizes. The first half works alone. */
export const CELEBRATION_IDEAS = [
  'Dinner at my favorite place',
  'A whole day with no plans',
  'A day trip somewhere new',
  'I frame the full card',
  'My friends cook me dinner',
  'I show friends what I made or learned',
  'Everyone tries my new thing for an evening',
  'A toast: each person says what they saw me do',
]

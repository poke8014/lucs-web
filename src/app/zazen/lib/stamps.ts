// The paper stamp card: one spot for each milestone on the way to the goal,
// stamped by a friend once it is reached. The app helps plan it and never counts
// the stamps. Pure logic. Reasons and sources: planning/zazen/group-rewards.md

import type { Goal } from './types'

/** What people aim for. */
export const STAMP_COUNT = 10
/** For a goal that doesn't break into ten. */
export const FEWER_STAMPS = 5

export type StampCount = NonNullable<Goal['stampCount']>

/** Five on the front and the rest on the back, so long ones don't push the others off the card (Luc, 2026-12-30). */
export const SPOTS_PER_SIDE = 5

/** Short enough to copy, and for five to fit on one side of an index card. */
export const MILESTONE_LENGTH = 60
/** The celebration shares the back with five milestones. */
export const CELEBRATION_LENGTH = 100

export function stampCount(goal: Goal): StampCount {
  return goal.stampCount ?? STAMP_COUNT
}

/** Every spot on the card in order, blank ones included. */
export function milestoneSpots(goal: Goal): string[] {
  return Array.from({ length: stampCount(goal) }, (_, i) => goal.stampSteps?.[i] ?? '')
}

export function namedMilestones(goal: Goal): string[] {
  return milestoneSpots(goal).filter((m) => m.trim())
}

/** Where the halfway milestone sits: the 5th of ten, the 3rd of five. */
export function halfwaySpot(count: number): number {
  return Math.ceil(count / 2) - 1
}

export function writeMilestone(goal: Goal, spot: number, text: string): Pick<Goal, 'stampSteps'> {
  return { stampSteps: milestoneSpots(goal).map((m, i) => (i === spot ? text : m)) }
}

/** Five loses nothing only while no more than five are named. */
export function canHaveFewer(goal: Goal): boolean {
  return namedMilestones(goal).length <= FEWER_STAMPS
}

/** Switch between ten and five. The first and the halfway milestone keep their places when there is room. */
export function resizeStampCard(goal: Goal, count: StampCount): Pick<Goal, 'stampCount' | 'stampSteps'> {
  if (count < stampCount(goal) && !canHaveFewer(goal)) return { stampCount: goal.stampCount, stampSteps: goal.stampSteps }
  const spots = milestoneSpots(goal)
  const half = halfwaySpot(spots.length)
  const named = (list: string[]) => list.filter((m) => m.trim())
  const before = named(spots.slice(0, half))
  const after = named(spots.slice(half))
  const newHalf = halfwaySpot(count)
  const roomy = before.length <= newHalf && after.length <= count - newHalf
  const gap = roomy && after.length > 0 ? newHalf - before.length : 0
  const packed = [...before, ...Array<string>(gap).fill(''), ...after]
  return { stampCount: count, stampSteps: Array.from({ length: count }, (_, i) => packed[i] ?? '') }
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

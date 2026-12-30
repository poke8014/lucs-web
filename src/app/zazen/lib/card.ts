// What a goal puts on index cards. One thing on each side, so a card is a
// reminder and not a copy of the plan (Luc, 2026-12-30). An answer stands the way
// it was written, under a printed label. The weekly step and the way back don't work
// as cards of their own, so they stay on the page with every answer: lib/answers.ts.
// Pure logic.

import { milestoneSpots } from './stamps'
import type { Goal } from './types'

/** The card to copy first. The dots go on the back, with the why. */
export interface GoalCard {
  id: string
  kind: 'goal'
  goal: string
  why?: string
}

/** The milestones to stamp, and on the back how to celebrate. */
export interface StampCard {
  id: string
  kind: 'stamps'
  goal: string
  /** One for each spot. Blank ones get named later, on paper. */
  spots: string[]
  celebration?: string
}

function written(text: string | undefined): string | undefined {
  return text?.trim() || undefined
}

export function goalCard(goal: Goal): GoalCard {
  return {
    id: goal.id,
    kind: 'goal',
    goal: goal.title.trim(),
    // The last one is the deepest.
    why: written([...goal.why].reverse().find((w) => w.trim())),
  }
}

export function stampCard(goal: Goal): StampCard {
  return {
    id: `${goal.id}-stamps`,
    kind: 'stamps',
    goal: goal.title.trim(),
    spots: milestoneSpots(goal).map((m) => m.trim()),
    celebration: written(goal.celebration),
  }
}

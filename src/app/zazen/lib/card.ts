// What a goal puts on index cards: the goal with its why on the back, then what to
// do each week with the dots on the back (Luc, 2026-12-30). One thing on each side,
// so a card is a reminder and not a copy of the plan. An answer stands the way it was
// written, under a printed label. The rough day and the way back stay on the page
// with every answer: lib/answers.ts. Pure logic.

import { weeklySteps } from './asks'
import { formatAmount, formatFrequency, sentenceCase } from './rules'
import { milestoneSpots, SPOTS_PER_SIDE } from './stamps'
import type { Goal } from './types'

/** The card to copy first. */
export interface GoalCard {
  id: string
  kind: 'goal'
  goal: string
  why?: string
}

/** What to do each week. The back is for its dots, one each time. */
export interface StepCard {
  id: string
  kind: 'step'
  often: string
  action: string
  when?: string
}

/** The milestones to stamp, on both sides, and on the back how to celebrate. */
export interface StampCard {
  id: string
  kind: 'stamps'
  goal: string
  /** One for each spot. Blank ones get named later, on paper. */
  front: string[]
  /** The other five of ten. None on a card with five. */
  back: string[]
  celebration?: string
}

function written(text: string | undefined): string | undefined {
  return text?.trim() || undefined
}

/** "when I pour coffee," -> "I pour coffee", because the card already says "When". */
function afterWhen(cue: string | undefined): string | undefined {
  return written(cue?.trim().replace(/^when(?:ever)?\s+/i, '').replace(/[,\s]+$/, ''))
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

/** A card for each weekly step, so each has its own dots. */
export function stepCards(goal: Goal): StepCard[] {
  return weeklySteps(goal).map((h) => ({
    id: `${goal.id}-${h.id}`,
    kind: 'step',
    often: sentenceCase(formatFrequency(h.perWeek)),
    // Written after "I will", so it gets its capital here.
    action: sentenceCase(h.action.trim()) + (h.amount === undefined ? '' : ` (${formatAmount(h.amount, h.unit)})`),
    when: afterWhen(h.cue),
  }))
}

export function stampCard(goal: Goal): StampCard {
  const spots = milestoneSpots(goal).map((m) => m.trim())
  return {
    id: `${goal.id}-stamps`,
    kind: 'stamps',
    goal: goal.title.trim(),
    front: spots.slice(0, SPOTS_PER_SIDE),
    back: spots.slice(SPOTS_PER_SIDE),
    celebration: written(goal.celebration),
  }
}

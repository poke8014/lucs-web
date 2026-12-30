// What a goal puts on index cards. One thing on each side, so a card is a
// reminder and not a copy of the plan (Luc, 2026-12-30). Every answer stands the
// way it was written, under a printed label: worked into a sentence of ours, half
// of them stopped making sense. Pure logic.

import { dangerIn } from './clarity'
import { activeHabits } from './plan'
import { formatAmount, formatFrequency } from './rules'
import { milestoneSpots } from './stamps'
import type { Goal } from './types'

/** Tapped more than typed. Each has to stand on a card of its own. */
export const COMMON_RISKS = [
  'Work or school gets busy',
  'I am too tired',
  'I forget',
  'I get sick or travel',
  'I stop feeling like it',
  'It scares me',
]

/** The card to copy first. The dots go on the back, with the why. */
export interface GoalCard {
  id: string
  kind: 'goal'
  goal: string
  why?: string
}

/** A weekly step, and on the back the same step for a rough day. */
export interface StepCard {
  id: string
  kind: 'step'
  when?: string
  action: string
  often: string
  rough?: string
}

/** What could get in the way, and on the back how to get back to it. */
export interface SlipCard {
  id: string
  kind: 'slip'
  risk: string
  /** What the way back is called. Something that scares them has another name for it. */
  label: string
  wayBack: string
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

/** "when I pour coffee," -> "I pour coffee", because the card already says "When". */
function afterWhen(cue: string | undefined): string | undefined {
  return written(cue?.trim().replace(/^when(?:ever)?\s+/i, '').replace(/[,\s]+$/, ''))
}

/** The same for "I will". */
function afterIWill(action: string): string {
  return action.trim().replace(/^i(?:\s+will|['’]ll)\s+/i, '')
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

export function stepCards(goal: Goal): StepCard[] {
  return activeHabits(goal)
    .filter((h) => h.action.trim())
    .map((h) => ({
      id: `${goal.id}-${h.id}`,
      kind: 'step',
      when: afterWhen(h.cue),
      action: afterIWill(h.action) + (h.amount === undefined ? '' : ` (${formatAmount(h.amount, h.unit)})`),
      often: sentenceCase(formatFrequency(h.perWeek)),
      rough: written(h.minimumVersion),
    }))
}

export function slipCards(goal: Goal): SlipCard[] {
  return goal.premortem.flatMap((entry): SlipCard[] => {
    const risk = written(entry.failure)
    const wayBack = written(entry.ifThen)
    if (!risk || !wayBack) return []
    const danger = dangerIn(entry)
    const label = danger === undefined ? 'How I get back to it' : danger ? 'What makes it safe' : 'The smallest step I can take anyway'
    return [{ id: `${goal.id}-${entry.id}`, kind: 'slip', risk, label, wayBack }]
  })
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

/** "once a week" -> "Once a week" */
export function sentenceCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

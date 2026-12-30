// The index cards a goal ends on. The daily card has what to do on the front, with
// room for dots, and why on the back. The stamp card has the milestones. Copied by
// hand, so each holds only what it needs. Pure logic.

import { formatDay, formatLong } from './dates'
import { activeHabits } from './plan'
import { formatAmount, formatFrequency } from './rules'
import { milestoneSpots } from './stamps'
import type { FirstTime, Goal, Habit, Target } from './types'

/** Tapped more than typed, so they have to read well after "If". */
export const COMMON_RISKS = [
  'Work or school gets busy',
  'I am too tired',
  'I forget',
  'I get sick or travel',
  'I stop feeling like it',
  'It scares me',
]

export interface CardStep {
  sentence: string
  often: string
  rough?: string
}

export interface CardContent {
  steps: CardStep[]
  ifThen?: string
  firstTime?: string
  goal: string
  instead?: string
  why?: string
  by?: string
  witness?: string
}

export interface StampCardContent {
  goal: string
  /** One for each spot. Blank ones get named later, on paper. */
  spots: string[]
  witness?: string
  celebration?: string
}

/** The target in the words a friend could check, with its number if it has one. */
export function finishLine(t: Target): string {
  const text = (t.checkable === false && t.proof?.trim()) || t.text.trim()
  return t.amount !== undefined ? `${text} (${formatAmount(t.amount, t.unit)})` : text
}

export function targetLine(t: Target): string {
  return `By ${formatLong(t.due)}: ${finishLine(t)}`
}

/** "It rains" -> "it rains" for mid-sentence use; leaves "NYC", "I" and "I'm" alone. */
export function softCase(s: string): string {
  if (s.length > 1 && s[1] === s[1].toLowerCase() && !/^I\b/.test(s)) return s.charAt(0).toLowerCase() + s.slice(1)
  return s
}

function bare(text: string): string {
  return text.trim().replace(/[.,;\s]+$/, '')
}

const CLAUSE = /^(?:i|i'm|i’m|i've|i’ve|my|the|it|we|our|he|she|they|someone|everyone)\b/i

/**
 * "When I pour Monday's coffee, I will move $125 to savings." An answer that
 * isn't a clause ("before work") stands on its own, without the "When".
 */
export function planSentence(habit: Pick<Habit, 'action' | 'cue'>): string {
  const action = softCase(bare(habit.action).replace(/^i(?: will|'ll|’ll) /i, ''))
  const cue = bare(habit.cue ?? '').replace(/^when(?:ever)? /i, '')
  if (!cue) return `I will ${action}.`
  const start = CLAUSE.test(cue) ? `When ${softCase(cue)}` : cue.charAt(0).toUpperCase() + cue.slice(1)
  return `${start}, I will ${action}.`
}

export function firstTimeLine(first: FirstTime): string {
  return formatDay(first.date)
}

export function ifThenLine(failure: string, response: string): string {
  return `If ${softCase(bare(failure).replace(/^if /i, ''))}: ${softCase(bare(response).replace(/^i(?: will|'ll|’ll) /i, ''))}.`
}

export function cardFor(goal: Goal): CardContent {
  // The risk someone marked as the biggest, or else the first one with a way back.
  const risks = goal.premortem.filter((e) => e.failure.trim() && e.ifThen?.trim())
  const risk = risks.find((e) => e.biggest) ?? risks[0]
  return {
    steps: activeHabits(goal)
      .filter((h) => h.action.trim())
      .map((h) => ({
        sentence: planSentence(h),
        often: formatFrequency(h.perWeek),
        rough: h.minimumVersion.trim() || undefined,
      })),
    ifThen: risk && ifThenLine(risk.failure, risk.ifThen ?? ''),
    firstTime: goal.firstTime && firstTimeLine(goal.firstTime),
    goal: goal.title.trim(),
    instead: goal.instead?.trim() || undefined,
    why: [...goal.why].reverse().find((w) => w.trim())?.trim(),
    by: goal.target?.text.trim() ? targetLine(goal.target) : undefined,
    witness: goal.witness?.trim() || undefined,
  }
}

export function stampCardFor(goal: Goal): StampCardContent {
  return {
    goal: goal.title.trim(),
    spots: milestoneSpots(goal).map((m) => m.trim()),
    witness: goal.witness?.trim() || undefined,
    celebration: goal.celebration?.trim() || undefined,
  }
}

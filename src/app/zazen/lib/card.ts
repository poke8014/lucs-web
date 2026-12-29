// The one index card a goal ends on: what to do on the front, why on the back.
// Copied by hand, so it holds only what someone needs on an ordinary day. Pure logic.

import { formatDay, formatTime } from './dates'
import { softCase, targetLine } from './deck'
import { activeHabits } from './plan'
import { formatFrequency } from './rules'
import type { FirstTime, Goal, Habit } from './types'

export const WEEKS = 13
/** Halfway: the line on the card, and a good week to show it to someone. */
export const HALFWAY = 7

/** Tapped more than typed, so they have to read well after "If". */
export const COMMON_RISKS = [
  'Work or school gets busy',
  'I am too tired',
  'I forget',
  'I get sick or travel',
  'I stop feeling like it',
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
  return formatDay(first.date) + (first.time ? `, ${formatTime(first.time)}` : '')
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

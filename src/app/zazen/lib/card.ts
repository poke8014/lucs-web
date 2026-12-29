// The one index card a goal ends on: what to do on the front, why on the back.
// Copied by hand, so it holds only what someone needs on an ordinary day. Pure logic.

import { formatDay, formatLong, formatTime } from './dates'
import { activeHabits } from './plan'
import { formatAmount, formatFrequency } from './rules'
import { KEPT_WEEK, keptWeekSpots, namedSteps } from './stamps'
import type { FirstTime, Goal, Habit, Target } from './types'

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
  /** What earns a stamp, once someone has named steps for it. */
  stamps?: string
  /** What happens at ten. */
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

/** "Calm" -> "calm" for mid-sentence use; leaves "NYC" and "I" alone. */
export function softCase(s: string): string {
  if (s.length > 1 && s[1] === s[1].toLowerCase() && s[0] !== 'I') return s.charAt(0).toLowerCase() + s.slice(1)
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
  return formatDay(first.date) + (first.time ? `, ${formatTime(first.time)}` : '')
}

export function ifThenLine(failure: string, response: string): string {
  return `If ${softCase(bare(failure).replace(/^if /i, ''))}: ${softCase(bare(response).replace(/^i(?: will|'ll|’ll) /i, ''))}.`
}

/** "Open an account; Book a lesson; A week I kept my habits" */
function stampLine(goal: Goal): string | undefined {
  const steps = namedSteps(goal)
  if (steps.length === 0) return undefined
  return [...steps, ...(keptWeekSpots(goal) > 0 ? [KEPT_WEEK] : [])].join('; ')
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
    stamps: stampLine(goal),
    celebration: goal.celebration?.trim() || undefined,
  }
}

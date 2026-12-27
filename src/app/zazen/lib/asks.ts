// One question on screen at a time. A step opens with its main question; the
// rest are follow-ups, asked only when the answers so far leave a gap.
// What counts as a gap: lib/clarity.ts. Everything a follow-up can fill in is
// also on the full form, opened from the plan page.

import {
  describesOutcome,
  includesPlan,
  isBrief,
  isCheckable,
  isOpenEnded,
  mentionsDate,
  mentionsFeeling,
  mentionsWhenOrWhere,
  readFrequency,
} from './clarity'
import { activeHabits } from './plan'
import type { Goal, Habit, StepId } from './types'

export type AskId =
  | 'why' | 'deeper' | 'picture' | 'feeling'
  | 'target' | 'number' | 'date'
  | 'action' | 'times' | 'cue' | 'sure'
  | 'risk' | 'response'
  | 'steps' | 'celebrate'
  | 'write' | 'share'

/** Every question a step might ask, in order. Steps not listed are one question already. */
const ASKS: Partial<Record<StepId, AskId[]>> = {
  why: ['why', 'deeper', 'picture', 'feeling'],
  target: ['target', 'number', 'date'],
  habits: ['action', 'times', 'cue', 'sure'],
  premortem: ['risk', 'response'],
  stamps: ['steps', 'celebrate'],
  cards: ['write', 'share'],
}

/** At most this many follow-ups to "why", however little was written. */
export const MAX_WHY_FOLLOW_UPS = 2

function whyAsks(goal: Goal): AskId[] {
  const [first = '', ...rest] = goal.why
  const later = rest.join(' ')
  const out: AskId[] = ['why']
  // An answer already given keeps its question, so Back can always return to it.
  const consider = (id: AskId, answered: boolean, missing: boolean) => {
    if (answered || (missing && out.length <= MAX_WHY_FOLLOW_UPS)) out.push(id)
  }
  const whys = `${first} ${later}`
  consider('deeper', !!later.trim(), isBrief(first))
  consider('picture', !!goal.endResult?.trim(), isOpenEnded(goal.title) && !describesOutcome(whys))
  consider('feeling', !!goal.feeling?.trim(), !mentionsFeeling(`${whys} ${goal.endResult ?? ''}`))
  return out
}

function habitAsks(habit: Habit | undefined): AskId[] {
  const action = habit?.action ?? ''
  const out: AskId[] = ['action']
  if (!readFrequency(action)) out.push('times')
  if (habit?.cue?.trim() || !mentionsWhenOrWhere(action)) out.push('cue')
  out.push('sure')
  return out
}

/** The questions worth asking on this step, given what is written so far. */
export function asksFor(step: StepId, goal: Goal): AskId[] {
  switch (step) {
    case 'why':
      return whyAsks(goal)
    case 'target': {
      const text = goal.target?.text ?? ''
      const out: AskId[] = ['target']
      if (goal.target?.amount !== undefined || !isCheckable(text)) out.push('number')
      if (mentionsDate(text)) out.push('date')
      return out
    }
    case 'habits':
      return habitAsks(activeHabits(goal)[0])
    case 'premortem': {
      const risk = goal.premortem[0]
      const open = !!risk?.failure.trim() && !includesPlan(risk.failure)
      return open || risk?.ifThen?.trim() ? ['risk', 'response'] : ['risk']
    }
    default:
      return ASKS[step] ?? []
  }
}

/** The question to show: the one asked for if this step has it, else the first. Null for one-question steps. */
export function currentAsk(step: StepId, asked: string | null): AskId | null {
  const all = ASKS[step]
  if (!all) return null
  return all.find((a) => a === asked) ?? all[0]
}

/** The next question worth asking (or the previous one, with -1). Undefined when the step is finished. */
export function neighborAsk(step: StepId, ask: AskId, goal: Goal, direction: 1 | -1): AskId | undefined {
  const all = ASKS[step] ?? []
  const at = all.indexOf(ask)
  const open = asksFor(step, goal)
  return direction === 1
    ? open.find((a) => all.indexOf(a) > at)
    : open.filter((a) => all.indexOf(a) < at).pop()
}

/** Where Back lands when coming from the step after. */
export function lastAsk(step: StepId, goal: Goal | undefined): AskId | undefined {
  return goal ? asksFor(step, goal).at(-1) : undefined
}

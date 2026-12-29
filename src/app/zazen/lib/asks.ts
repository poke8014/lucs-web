// One question on screen at a time. A step opens with its main question; the
// rest are follow-ups, asked only when the answers so far leave a gap.
// What counts as a gap: lib/clarity.ts. Everything a follow-up can fill in is
// also on the full form, opened from the plan page.

import { includesPlan, isBrief, mentionsDate, mentionsFeeling, mentionsWhenOrWhere } from './clarity'
import { activeHabits } from './plan'
import type { Goal, Habit, StepId } from './types'

export type AskId =
  | 'why' | 'deeper'
  | 'target' | 'date'
  | 'action' | 'cue' | 'sure'
  | 'risk' | 'response'
  | 'picture' | 'feeling' | 'who'
  | 'steps' | 'celebrate'
  | 'write' | 'share'

/** Every question a step might ask, in order. Steps not listed are one question already. */
const ASKS: Partial<Record<StepId, AskId[]>> = {
  why: ['why', 'deeper'],
  target: ['target', 'date'],
  habits: ['action', 'cue', 'sure'],
  premortem: ['risk', 'response'],
  identity: ['picture', 'feeling', 'who'],
  stamps: ['steps', 'celebrate'],
  cards: ['write', 'share'],
}

/** The weekly steps with something written in them. */
export function weeklySteps(goal: Goal): Habit[] {
  return activeHabits(goal).filter((h) => h.action.trim())
}

/** An answer already given keeps its question, so Back can always return to it. */
export function needsCue(habit: Habit): boolean {
  return !!habit.cue?.trim() || !mentionsWhenOrWhere(habit.action)
}

/** The questions worth asking on this step, given what is written so far. */
export function asksFor(step: StepId, goal: Goal): AskId[] {
  switch (step) {
    case 'why': {
      const [first = '', ...rest] = goal.why
      return rest.some((w) => w.trim()) || isBrief(first) ? ['why', 'deeper'] : ['why']
    }
    case 'target':
      return mentionsDate(goal.target?.text ?? '') ? ['target', 'date'] : ['target']
    case 'habits':
      return weeklySteps(goal).some(needsCue) ? ['action', 'cue', 'sure'] : ['action', 'sure']
    case 'identity': {
      const said = [...goal.why, goal.endResult ?? ''].join(' ')
      return goal.feeling?.trim() || !mentionsFeeling(said) ? ['picture', 'feeling', 'who'] : ['picture', 'who']
    }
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

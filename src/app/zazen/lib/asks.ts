// One question on screen at a time. A step opens with its main question; the
// rest are follow-ups, asked only when the answers so far leave a gap.
// What counts as a gap: lib/clarity.ts. Everything a follow-up can fill in is
// also on the full form, opened from the plan page.

import { isAboutStopping, isBrief, mentionsFeeling, mentionsWhenOrWhere } from './clarity'
import { activeHabits } from './plan'
import type { Goal, Habit, StepId } from './types'

export type AskId =
  | 'instead' | 'why' | 'deeper'
  | 'target' | 'proof'
  | 'action' | 'cue'
  | 'picture' | 'feeling' | 'who'
  | 'risk' | 'response'
  | 'first' | 'witness'
  | 'first_milestone' | 'halfway' | 'milestones' | 'celebrate'

/** Every question a step might ask, in order. Steps not listed are one question already. */
const ASKS: Partial<Record<StepId, AskId[]>> = {
  why: ['instead', 'why', 'deeper'],
  target: ['target', 'proof'],
  habits: ['action', 'cue'],
  identity: ['picture', 'feeling', 'who'],
  premortem: ['risk', 'response'],
  // The second one is only asked when planning with friends.
  first_time: ['first', 'witness'],
  // The first and the halfway point are easier to name than a list of ten.
  stamps: ['first_milestone', 'halfway', 'milestones', 'celebrate'],
}

/** The weekly steps with something written in them. */
export function weeklySteps(goal: Goal): Habit[] {
  return activeHabits(goal).filter((h) => h.action.trim())
}

export function needsCue(habit: Habit): boolean {
  return !habit.cue?.trim() && !mentionsWhenOrWhere(habit.action)
}

/**
 * The questions worth asking on this step, given what is written so far. An
 * answer already given keeps its question, so Back can return to it, unless
 * the card before it shows the same answer.
 */
export function asksFor(step: StepId, goal: Goal, withFriends = false): AskId[] {
  switch (step) {
    case 'why': {
      const [first = '', ...rest] = goal.why
      return [
        ...(goal.instead?.trim() || isAboutStopping(goal.title) ? (['instead'] as const) : []),
        'why',
        ...(rest.some((w) => w.trim()) || isBrief(first) ? (['deeper'] as const) : []),
      ]
    }
    case 'target':
      return goal.target?.checkable === false ? ['target', 'proof'] : ['target']
    case 'habits':
      return weeklySteps(goal).some(needsCue) ? ['action', 'cue'] : ['action']
    case 'identity': {
      const said = [...goal.why, goal.endResult ?? ''].join(' ')
      return goal.feeling?.trim() || !mentionsFeeling(said) ? ['picture', 'feeling', 'who'] : ['picture', 'who']
    }
    case 'premortem':
      return canAsk('response', goal) ? ['risk', 'response'] : ['risk']
    case 'first_time':
      return withFriends ? ['first', 'witness'] : ['first']
    default:
      return ASKS[step] ?? []
  }
}

/** Whether the answer a follow-up builds on is there. */
function canAsk(ask: AskId, goal: Goal): boolean {
  switch (ask) {
    case 'proof':
      return !!goal.target?.text.trim()
    case 'cue':
      return weeklySteps(goal).length > 0
    case 'response':
      return !!goal.premortem[0]?.failure.trim()
    default:
      return true
  }
}

/**
 * The question to show: the one asked for if this step has it and it can be
 * answered yet, else the first worth asking. Null for one-question steps.
 */
export function currentAsk(step: StepId, asked: string | null, goal: Goal): AskId | null {
  const all = ASKS[step]
  if (!all) return null
  return all.find((a) => a === asked && canAsk(a, goal)) ?? asksFor(step, goal)[0]
}

/** The next question worth asking (or the previous one, with -1). Undefined when the step is finished. */
export function neighborAsk(step: StepId, ask: AskId, goal: Goal, direction: 1 | -1, withFriends = false): AskId | undefined {
  const all = ASKS[step] ?? []
  const at = all.indexOf(ask)
  const open = asksFor(step, goal, withFriends)
  return direction === 1
    ? open.find((a) => all.indexOf(a) > at)
    : open.filter((a) => all.indexOf(a) < at).pop()
}

/** Where Back lands when coming from the step after. */
export function lastAsk(step: StepId, goal: Goal | undefined, withFriends = false): AskId | undefined {
  return goal ? asksFor(step, goal, withFriends).at(-1) : undefined
}

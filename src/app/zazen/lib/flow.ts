// The order the planner asks things in, and what is open to whom. Pure logic.
// First walkthrough: one step at a time, taking a single goal from an idea to
// one index card. Other goals are a second, separate run, started from the plan
// page: list them, see how they connect, choose what to fund. So is the life check.

import { readFrequency } from './clarity'
import { activeHabits, fundedGoals, openGoals, parkUnfunded, setFunded, STEP_IDS, updateGoal } from './plan'
import type { Goal, StepId, StepStatus, ZazenPlan } from './types'

export interface Part {
  name: string
  steps: StepId[]
}

/**
 * Setting up a goal, in three parts: what and why, how, then a look ahead at
 * a bad day, at what could end it, and at the first time. This is the
 * order of the walkthrough; everything else about it follows from here.
 */
export const PARTS: Part[] = [
  { name: 'Your goal', steps: ['company', 'first_goal', 'why'] },
  { name: 'Break it down', steps: ['target', 'habits'] },
  { name: 'Look ahead', steps: ['worst_day', 'premortem', 'first_time'] },
]

/** The walkthrough: one goal, start to finish. It ends on the card. */
export const WALKTHROUGH_STEPS: StepId[] = [...PARTS.flatMap((p) => p.steps), 'card']

/** Steps that work on one funded goal, in order. */
export const GOAL_STEPS: StepId[] = WALKTHROUGH_STEPS.filter((id) => id !== 'company' && id !== 'first_goal')

/** About one goal too, but only offered on the plan page. */
export const EXTRA_GOAL_STEPS: StepId[] = ['identity']

/** The run for everything after the first goal: list the others, see what they do for each other, choose. */
export const MORE_STEPS: StepId[] = ['goals', 'synergy', 'prioritize']

/**
 * The older paper run: a set of cards and ten stamps. The one card replaced it on
 * 2026-12-29. Only plans that already used it still link here.
 */
export const PAPER_STEPS: StepId[] = ['stamps', 'cards']

/** Steps that look at the whole plan, in order. The opening questions are only for the walkthrough: `goals` covers them after. */
export const PLAN_STEPS: StepId[] = STEP_IDS.filter(
  (id) => id !== 'company' && id !== 'first_goal' && !isGoalStep(id),
)

export function isGoalStep(id: StepId): boolean {
  return [...GOAL_STEPS, ...EXTRA_GOAL_STEPS, ...PAPER_STEPS].includes(id)
}

/** The goal the walkthrough sets up: the top funded one, or the first written down before any is funded. */
export function walkthroughGoal(plan: ZazenPlan): Goal | undefined {
  return fundedGoals(plan)[0] ?? openGoals(plan)[0]
}

/**
 * What still has to be written before this step can be left, or null.
 * Only the answers a working plan can't do without are asked for.
 */
export function stepBlocker(plan: ZazenPlan, id: StepId, goal?: Goal): string | null {
  switch (id) {
    case 'first_goal':
      return walkthroughGoal(plan)?.title.trim() ? null : 'Write one goal to keep going.'
    case 'goals':
      return openGoals(plan).some((g) => g.title.trim()) ? null : 'Write one goal to keep going.'
    case 'prioritize':
      return fundedGoals(plan).length > 0 ? null : 'Fund at least one goal to keep going.'
    case 'why':
      return goal?.why.some((w) => w.trim()) ? null : 'Write one reason to keep going.'
    case 'target':
      return goal?.target?.text.trim() ? null : 'Write what will be true to keep going.'
    case 'habits':
      return goal && activeHabits(goal).some((h) => h.action.trim())
        ? null
        : 'Write one weekly step to keep going.'
    default:
      return null
  }
}

function isSettled(plan: ZazenPlan, id: StepId): boolean {
  return plan.steps[id] === 'done' || plan.steps[id] === 'skipped'
}

/**
 * True for good once the first walkthrough is finished. A plan that already has
 * ticks or check-ins counts too: someone is living with it.
 */
export function walkthroughDone(plan: ZazenPlan): boolean {
  return (
    plan.ticks.length > 0 ||
    plan.checkIns.length > 0 ||
    WALKTHROUGH_STEPS.every((id) => isSettled(plan, id))
  )
}

/** The furthest step the walkthrough has reached. */
export function frontierStep(plan: ZazenPlan): StepId {
  const goal = walkthroughGoal(plan)
  return (
    WALKTHROUGH_STEPS.find((id) => !isSettled(plan, id) || stepBlocker(plan, id, goal) !== null) ??
    WALKTHROUGH_STEPS[WALKTHROUGH_STEPS.length - 1]
  )
}

/** The step to show during the walkthrough: the one asked for, unless it is still ahead. */
export function reachableStep(plan: ZazenPlan, asked: StepId | null): StepId {
  const steps = WALKTHROUGH_STEPS
  const frontier = frontierStep(plan)
  if (!asked || !steps.includes(asked)) return frontier
  return steps.indexOf(asked) <= steps.indexOf(frontier) ? asked : frontier
}

/** Leave a step: record it, and apply what finishing it means for the plan. */
export function settleStep(plan: ZazenPlan, id: StepId, status: StepStatus = 'done'): ZazenPlan {
  const next = { ...plan, steps: { ...plan.steps, [id]: status } }
  if (id === 'prioritize') return parkUnfunded(next)
  // The walkthrough never asks what to fund: its one goal is funded by going through it.
  const goal = walkthroughGoal(plan)
  if (!walkthroughDone(plan) && goal && goal.status !== 'funded') return setFunded(next, goal.id, true)
  return next
}

/**
 * Tidy the weekly steps when leaving their card: empty ones go, and words that
 * say how often are lifted out, because the number under the step says it now.
 */
export function tidyWeeklySteps(plan: ZazenPlan, goalId: string): ZazenPlan {
  const goal = plan.goals.find((g) => g.id === goalId)
  if (!goal) return plan
  return updateGoal(plan, goalId, {
    habits: goal.habits
      .filter((h) => h.retiredAt || h.action.trim())
      .map((h) => (h.retiredAt ? h : { ...h, action: readFrequency(h.action)?.action ?? h.action })),
  })
}

/** A goal is set up once it has a target and something to do each week. */
export function isGoalSetUp(goal: Goal): boolean {
  return !!goal.target?.text.trim() && activeHabits(goal).some((h) => h.action.trim())
}

/** Goals with enough of a plan to copy onto cards. */
export function paperReadyGoals(plan: ZazenPlan): Goal[] {
  return fundedGoals(plan).filter(isGoalSetUp)
}

/** True once someone has been through the cards for at least one goal. */
export function cardsWritten(plan: ZazenPlan): boolean {
  return plan.steps.cards === 'done'
}

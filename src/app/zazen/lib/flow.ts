// The order the planner asks things in, and what is open to whom. Pure logic.
// First walkthrough: one step at a time, taking the top-ranked goal all the way
// to weekly habits. After it, every step can be opened from the plan page.

import { activeHabits, fundedGoals, openGoals, parkUnfunded, STEP_IDS } from './plan'
import type { Goal, StepId, StepStatus, ZazenPlan } from './types'

/** Steps that work on one funded goal, in order. */
export const GOAL_STEPS: StepId[] = [
  'why',
  'identity',
  'target',
  'habits',
  'worst_day',
  'premortem',
  'stamps',
  'cards',
]

/** Steps that look at the whole plan, in order. The opening question is only for the walkthrough: `goals` covers it after. */
export const PLAN_STEPS: StepId[] = STEP_IDS.filter((id) => id !== 'first_goal' && !GOAL_STEPS.includes(id))

/** Steps that come before there is a full list of goals. */
const BEFORE_LIST: StepId[] = ['first_goal', 'wheel', 'goals']

export function isGoalStep(id: StepId): boolean {
  return GOAL_STEPS.includes(id)
}

/** The walkthrough's steps. With a single goal there is nothing to connect, so synergy drops out. */
export function walkthroughSteps(plan: ZazenPlan): StepId[] {
  return openGoals(plan).length < 2 ? STEP_IDS.filter((id) => id !== 'synergy') : STEP_IDS
}

/** The goal the walkthrough sets up: the one ranked first. */
export function walkthroughGoal(plan: ZazenPlan): Goal | undefined {
  return fundedGoals(plan)[0]
}

/**
 * What still has to be written before this step can be left, or null.
 * Only the answers a working plan can't do without are asked for.
 */
export function stepBlocker(plan: ZazenPlan, id: StepId, goal?: Goal): string | null {
  switch (id) {
    case 'first_goal':
    case 'goals':
      return openGoals(plan).some((g) => g.title.trim()) ? null : 'Write one goal to keep going.'
    case 'prioritize':
      return fundedGoals(plan).length > 0 ? null : 'Fund at least one goal to keep going.'
    case 'why':
      return goal?.why.some((w) => w.trim()) ? null : 'Write one reason to keep going.'
    case 'target':
      return goal?.target?.text.trim() ? null : 'Write a 90-day target to keep going.'
    case 'habits':
      return goal && activeHabits(goal).some((h) => h.action.trim())
        ? null
        : 'Add one weekly habit to keep going.'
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
    walkthroughSteps(plan).every((id) => isSettled(plan, id))
  )
}

/** The furthest step the walkthrough has reached. */
export function frontierStep(plan: ZazenPlan): StepId {
  const steps = walkthroughSteps(plan)
  const goal = walkthroughGoal(plan)
  // Clearing the list on the goals page is caught by `goals`, not by jumping back to the first question.
  const blocked = (id: StepId) => id !== 'first_goal' && stepBlocker(plan, id, goal) !== null
  return (
    steps.find((id) => !isSettled(plan, id) || blocked(id)) ??
    steps[steps.length - 1]
  )
}

/** The step to show during the walkthrough: the one asked for, unless it is still ahead. */
export function reachableStep(plan: ZazenPlan, asked: StepId | null): StepId {
  const steps = walkthroughSteps(plan)
  const frontier = frontierStep(plan)
  if (!asked || !steps.includes(asked)) return frontier
  return steps.indexOf(asked) <= steps.indexOf(frontier) ? asked : frontier
}

/** Leave a step: record it, and apply what finishing it means for the plan. */
export function settleStep(plan: ZazenPlan, id: StepId, status: StepStatus = 'done'): ZazenPlan {
  const steps = { ...plan.steps, [id]: status }
  // Record the dropped synergy step, so adding goals later doesn't reopen the walkthrough.
  if (!BEFORE_LIST.includes(id) && steps.synergy === 'todo' && openGoals(plan).length < 2) {
    steps.synergy = 'skipped'
  }
  const next = { ...plan, steps }
  return id === 'prioritize' ? parkUnfunded(next) : next
}

/** A goal is set up once it has a target and something to do each week. */
export function isGoalSetUp(goal: Goal): boolean {
  return !!goal.target?.text.trim() && activeHabits(goal).some((h) => h.action.trim())
}

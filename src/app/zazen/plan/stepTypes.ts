import type { DateString, Goal, ZazenPlan } from '../lib/types'
import type { PlanUpdate } from '../usePlan'

export interface StepProps {
  plan: ZazenPlan
  update: PlanUpdate
  today: DateString
  /** Open another step (and optionally a goal). */
  goTo: (step: string, goalId?: string) => void
}

export interface FirstGoalProps extends StepProps {
  /** Move on, when the step allows it. */
  onNext: () => void
}

export interface GoalStepProps extends StepProps {
  goal: Goal
}

// Pure plan operations: factories and the edits the wizard and check-ins make.
// Every function returns a new plan; nothing here touches storage or the DOM.

import { addDays, monthKey, planStartFor, planYearFor } from './dates'
import { describeHabit, rescaleTarget, targetFollowsHabit } from './rules'
import type {
  DateString,
  Goal,
  Habit,
  HabitChangeKind,
  StepId,
  StepStatus,
  Timestamp,
  ZazenPlan,
} from './types'

export const STEP_IDS: StepId[] = [
  'wheel',
  'goals',
  'difficulty',
  'synergy',
  'prioritize',
  'why',
  'identity',
  'target',
  'habits',
  'worst_day',
  'premortem',
]

export const DEFAULT_AREAS = [
  'Health',
  'Work',
  'Money',
  'Family and friends',
  'Love',
  'Growth',
  'Fun',
  'Home',
]

export const MAX_FUNDED = 5
export const TARGET_DAYS = 90

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function emptyPlan(today: DateString, now: Timestamp): ZazenPlan {
  const steps = {} as Record<StepId, StepStatus>
  for (const id of STEP_IDS) steps[id] = 'todo'
  return {
    version: 1,
    createdAt: now,
    updatedAt: now,
    year: planYearFor(today),
    startDate: planStartFor(today),
    steps,
    wheel: [],
    deck: { values: [], proof: [] },
    goals: [],
    ticks: [],
    checkIns: [],
    settings: { reviewDay: 0, reviewTime: '18:00' },
  }
}

export function newGoal(title: string, now: Timestamp, area?: string): Goal {
  return {
    id: newId(),
    title,
    area,
    status: 'candidate',
    helps: [],
    why: [],
    identity: [],
    pastTargets: [],
    milestones: [],
    habits: [],
    premortem: [],
    createdAt: now,
  }
}

export function newHabit(action = ''): Habit {
  return { id: newId(), action, perWeek: 3, minimumVersion: '', history: [] }
}

export function defaultTargetDue(plan: ZazenPlan): DateString {
  return addDays(plan.startDate, TARGET_DAYS)
}

// ---------- queries ----------

export function fundedGoals(plan: ZazenPlan): Goal[] {
  return plan.goals
    .filter((g) => g.status === 'funded')
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
}

/** Goals still in play for choosing: everything not merged away or closed. */
export function openGoals(plan: ZazenPlan): Goal[] {
  return plan.goals.filter(
    (g) => g.status === 'candidate' || g.status === 'funded' || g.status === 'parked',
  )
}

export function parkedGoals(plan: ZazenPlan): Goal[] {
  return plan.goals.filter((g) => g.status === 'parked' || g.status === 'candidate')
}

export function activeHabits(goal: Goal): Habit[] {
  return goal.habits.filter((h) => !h.retiredAt)
}

export interface HabitRef {
  goal: Goal
  habit: Habit
}

/** Every live habit on a funded goal, in goal order. */
export function liveHabits(plan: ZazenPlan): HabitRef[] {
  return fundedGoals(plan).flatMap((goal) =>
    activeHabits(goal).map((habit) => ({ goal, habit })),
  )
}

export function findHabit(plan: ZazenPlan, habitId: string): HabitRef | null {
  for (const goal of plan.goals) {
    const habit = goal.habits.find((h) => h.id === habitId)
    if (habit) return { goal, habit }
  }
  return null
}

export function completedStepCount(plan: ZazenPlan): number {
  return STEP_IDS.filter((id) => plan.steps[id] === 'done').length
}

export function hasAnyProgress(plan: ZazenPlan): boolean {
  return plan.goals.length > 0 || STEP_IDS.some((id) => plan.steps[id] !== 'todo')
}

/** Resume target: the first step neither done nor skipped. */
export function firstUnfinishedStep(plan: ZazenPlan): StepId | null {
  return (
    STEP_IDS.find((id) => plan.steps[id] !== 'done' && plan.steps[id] !== 'skipped') ?? null
  )
}

// ---------- edits ----------

export function updateGoal(plan: ZazenPlan, id: string, patch: Partial<Goal>): ZazenPlan {
  return { ...plan, goals: plan.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }
}

export function removeGoal(plan: ZazenPlan, id: string): ZazenPlan {
  return {
    ...plan,
    goals: plan.goals
      .filter((g) => g.id !== id)
      .map((g) => ({
        ...g,
        helps: g.helps.filter((h) => h !== id),
        ...(g.mergedInto === id ? { mergedInto: undefined, status: 'candidate' as const } : {}),
      })),
  }
}

export function updateHabit(
  plan: ZazenPlan,
  goalId: string,
  habitId: string,
  patch: Partial<Habit>,
): ZazenPlan {
  return {
    ...plan,
    goals: plan.goals.map((g) =>
      g.id === goalId
        ? { ...g, habits: g.habits.map((h) => (h.id === habitId ? { ...h, ...patch } : h)) }
        : g,
    ),
  }
}

/** Toggle the synergy edge "from makes to easier". */
export function toggleHelps(plan: ZazenPlan, fromId: string, toId: string): ZazenPlan {
  const from = plan.goals.find((g) => g.id === fromId)
  if (!from || fromId === toId) return plan
  const helps = from.helps.includes(toId)
    ? from.helps.filter((h) => h !== toId)
    : [...from.helps, toId]
  return updateGoal(plan, fromId, { helps })
}

/** Fold `id` into `intoId`. Its synergy edges move to the surviving goal. */
export function mergeGoal(plan: ZazenPlan, id: string, intoId: string): ZazenPlan {
  const goal = plan.goals.find((g) => g.id === id)
  const into = plan.goals.find((g) => g.id === intoId)
  if (!goal || !into || id === intoId) return plan
  const helps = Array.from(new Set([...into.helps, ...goal.helps])).filter(
    (h) => h !== intoId && h !== id,
  )
  return {
    ...plan,
    goals: plan.goals.map((g) => {
      if (g.id === id) return { ...g, status: 'merged', mergedInto: intoId, rank: undefined }
      if (g.id === intoId) return { ...g, helps }
      return g
    }),
  }
}

export function unmergeGoal(plan: ZazenPlan, id: string): ZazenPlan {
  return updateGoal(plan, id, { status: 'candidate', mergedInto: undefined })
}

/**
 * Fund or unfund a goal. Funding appends it to the end of the ranking and is
 * refused (plan returned unchanged) once MAX_FUNDED goals are funded.
 */
export function setFunded(plan: ZazenPlan, id: string, funded: boolean): ZazenPlan {
  const current = fundedGoals(plan)
  if (funded) {
    if (current.some((g) => g.id === id)) return plan
    if (current.length >= MAX_FUNDED) return plan
    return updateGoal(plan, id, { status: 'funded', rank: current.length })
  }
  const next = updateGoal(plan, id, { status: 'candidate', rank: undefined })
  return rerank(next)
}

/** Move a funded goal up (-1) or down (+1) in the ranking. */
export function moveFunded(plan: ZazenPlan, id: string, delta: -1 | 1): ZazenPlan {
  const order = fundedGoals(plan).map((g) => g.id)
  const i = order.indexOf(id)
  const j = i + delta
  if (i < 0 || j < 0 || j >= order.length) return plan
  ;[order[i], order[j]] = [order[j], order[i]]
  return {
    ...plan,
    goals: plan.goals.map((g) => {
      const r = order.indexOf(g.id)
      return r >= 0 ? { ...g, rank: r } : g
    }),
  }
}

function rerank(plan: ZazenPlan): ZazenPlan {
  const order = fundedGoals(plan).map((g) => g.id)
  return {
    ...plan,
    goals: plan.goals.map((g) => {
      const r = order.indexOf(g.id)
      return r >= 0 ? { ...g, rank: r } : g
    }),
  }
}

/** Completing Prioritize: every unfunded candidate goes on the shelf. */
export function parkUnfunded(plan: ZazenPlan): ZazenPlan {
  return {
    ...plan,
    goals: plan.goals.map((g) => (g.status === 'candidate' ? { ...g, status: 'parked' } : g)),
  }
}

/** Swap a funded goal out for a parked one (half-year check-in). */
export function swapGoals(plan: ZazenPlan, outId: string, inId: string): ZazenPlan {
  const out = plan.goals.find((g) => g.id === outId)
  if (!out || out.status !== 'funded') return plan
  const rank = out.rank
  return {
    ...plan,
    goals: plan.goals.map((g) => {
      if (g.id === outId) return { ...g, status: 'parked', rank: undefined }
      if (g.id === inId) return { ...g, status: 'funded', rank }
      return g
    }),
  }
}

// ---------- habit changes ----------

/**
 * Resize or reshape a habit: apply the patch, log the change in its history,
 * clear the confidence rating (the new version needs rating again), and let
 * the 90-day target follow when this is the goal's one sized habit.
 */
export function resizeHabit(
  plan: ZazenPlan,
  goalId: string,
  habitId: string,
  patch: Partial<Habit>,
  kind: HabitChangeKind,
  now: Timestamp,
  reason?: string,
): ZazenPlan {
  const goal = plan.goals.find((g) => g.id === goalId)
  const habit = goal?.habits.find((h) => h.id === habitId)
  if (!goal || !habit) return plan
  const next: Habit = { ...habit, ...patch }
  const change = { at: now, kind, from: describeHabit(habit), to: describeHabit(next), reason }
  let out = updateHabit(plan, goalId, habitId, {
    ...patch,
    confidence: undefined,
    history: [...habit.history, change],
  })
  if (goal.target && targetFollowsHabit(goal, habit) && next.amount !== undefined) {
    out = updateGoal(out, goalId, { target: rescaleTarget(goal.target, habit, next) })
  }
  return out
}

/** The month a new focus habit is for: this month, or the plan's first month if it hasn't started. */
export function focusMonthFor(plan: ZazenPlan, today: DateString): string {
  return monthKey(today >= plan.startDate ? today : plan.startDate)
}

/** One focus habit per month across the whole plan. */
export function setFocusHabit(plan: ZazenPlan, habitId: string | null, month: string): ZazenPlan {
  return {
    ...plan,
    goals: plan.goals.map((g) => ({
      ...g,
      habits: g.habits.map((h) => {
        if (h.id === habitId) return { ...h, focusMonth: month }
        if (h.focusMonth === month) return { ...h, focusMonth: undefined }
        return h
      }),
    })),
  }
}

export function focusHabit(plan: ZazenPlan, month: string): HabitRef | null {
  for (const goal of plan.goals) {
    const habit = goal.habits.find((h) => h.focusMonth === month && !h.retiredAt)
    if (habit) return { goal, habit }
  }
  return null
}

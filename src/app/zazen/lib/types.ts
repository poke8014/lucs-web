// Zazen plan data contract. One plan per browser, stored as versioned JSON in
// localStorage (`zazen.plan.v1`). The shape is meant to map 1:1 onto future
// Supabase tables (plans, goals, habits, ticks, check_ins) when groups arrive.
// Spec: planning/zazen/specs/solo-planner.md

/** Calendar date, local, `YYYY-MM-DD`. */
export type DateString = string

/** Timestamp, `Date.toISOString()`. */
export type Timestamp = string

export type StepId =
  | 'first_goal'
  | 'wheel'
  | 'goals'
  | 'synergy'
  | 'prioritize'
  | 'why'
  | 'target'
  | 'habits'
  | 'worst_day'
  | 'identity'
  | 'premortem'
  | 'stamps'
  | 'cards'

export type StepStatus = 'todo' | 'done' | 'skipped'

export type Difficulty = 'easy' | 'hard' | 'impossible'

/**
 * candidate: written down, not yet prioritized
 * funded: one of the 3-5 goals the year's energy goes to
 * parked: kept on the shelf, can be swapped in at any time
 * merged: folded into another goal (`mergedInto`)
 */
export type GoalStatus = 'candidate' | 'funded' | 'parked' | 'merged' | 'done' | 'dropped'

export interface WheelRating {
  area: string
  /** 1-10, gut feel; 0 = not scored yet. */
  score: number
}

export interface WheelSnapshot {
  takenAt: Timestamp
  ratings: WheelRating[]
}

export interface Target {
  text: string
  amount?: number
  unit?: string
  due: DateString
  /** Only in plans from before 2026-12-28, when check-ins scored it. */
  result?: 'hit' | 'partly' | 'missed'
}

export interface Milestone {
  id: string
  title: string
  due?: DateString
  doneAt?: Timestamp
}

export type HabitChangeKind = 'shrink' | 'grow' | 'replace' | 'keep'

export interface HabitChange {
  at: Timestamp
  kind: HabitChangeKind
  /** Human-readable before and after, from describeHabit. */
  from: string
  to: string
  reason?: string
}

export interface Habit {
  id: string
  action: string
  /** Per session. Weekly volume = (amount ?? 1) x perWeek. */
  amount?: number
  unit?: string
  /** 1-7 sessions a week. */
  perWeek: number
  /** The smallest version that still counts on a terrible day. */
  minimumVersion: string
  cue?: string
  enjoyment?: string
  reward?: string
  /** 0-100. Only in plans from before 2026-12-28, when the planner asked how sure they were. */
  confidence?: number
  /** `YYYY-MM` of the month this is the focus habit. */
  focusMonth?: string
  retiredAt?: Timestamp
  history: HabitChange[]
}

export interface PremortemEntry {
  id: string
  failure: string
  ifThen?: string
  biggest?: boolean
}

export interface Goal {
  id: string
  title: string
  area?: string
  status: GoalStatus
  /** Order among funded goals, 0 first. */
  rank?: number
  /** Only in plans from before 2026-12-28. How hard a goal is shows after the first few dots, on paper. */
  difficulty?: Difficulty
  /** Same: the original out-of-reach wording, kept when the title became a first milestone. */
  moonshot?: string
  /** Synergy edges: ids of goals this one makes easier. */
  helps: string[]
  mergedInto?: string
  why: string[]
  feeling?: string
  endResult?: string
  identity: string[]
  target?: Target
  pastTargets: Target[]
  milestones: Milestone[]
  habits: Habit[]
  premortem: PremortemEntry[]
  /** Named one-off steps that earn a stamp, in order. Unnamed spots go to kept weeks. */
  stampSteps?: string[]
  /** How the person would like to celebrate ten stamps. */
  celebration?: string
  createdAt: Timestamp
}

export interface Tick {
  habitId: string
  date: DateString
  kind: 'full' | 'minimum'
}

export type CheckInType = 'weekly' | 'monthly' | 'quarterly' | 'halfyear'

export type Felt = 'easy' | 'right' | 'hard'

export type FrictionCause =
  | 'no_time'
  | 'low_energy'
  | 'no_cue'
  | 'environment'
  | 'too_big'
  | 'unclear'
  | 'lost_why'
  | 'life_event'

export interface HabitReview {
  habitId: string
  done: number
  planned: number
  felt?: Felt
  friction?: FrictionCause
}

export interface CheckInRecord {
  id: string
  type: CheckInType
  /** Week: its Monday (`YYYY-MM-DD`); month `YYYY-MM`; quarter `YYYY-Qn`; half `YYYY-Hn`. */
  period: string
  completedAt: Timestamp
  /** Weekly only. */
  habits?: HabitReview[]
  /** Free-text answers keyed by question id. */
  answers: Record<string, string>
}

export interface PlanSettings {
  /** 0 = Sunday ... 6 = Saturday. */
  reviewDay: number
  /** `HH:MM`, 24-hour. */
  reviewTime: string
}

export interface Deck {
  values: string[]
  mission?: string
  proof: string[]
}

/** Optional answers about the year before the plan's. */
export interface LookBack {
  proud?: string
  hard?: string
  learned?: string
  leaving?: string
  movie?: string
}

export interface ZazenPlan {
  version: 1
  createdAt: Timestamp
  updatedAt: Timestamp
  /** The year being planned. */
  year: number
  /** First day the plan runs; 90-day targets count from here. */
  startDate: DateString
  steps: Record<StepId, StepStatus>
  /** `[0]` is the baseline. */
  wheel: WheelSnapshot[]
  deck: Deck
  /** Absent until something is written on the look back page. */
  lookBack?: LookBack
  goals: Goal[]
  // The site plans, it does not track. These three are no longer written or shown,
  // only kept so an older plan or backup loses nothing.
  ticks: Tick[]
  checkIns: CheckInRecord[]
  settings: PlanSettings
}

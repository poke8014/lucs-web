// Zazen plan data contract. One plan per browser, stored as versioned JSON in
// localStorage (`zazen.plan.v1`). The shape is meant to map 1:1 onto future
// Supabase tables (plans, goals, habits, ticks, check_ins) when groups arrive.
// Spec: planning/zazen/specs/solo-planner.md

/** Calendar date, local, `YYYY-MM-DD`. */
export type DateString = string

/** Timestamp, `Date.toISOString()`. */
export type Timestamp = string

export type StepId =
  | 'company'
  | 'first_goal'
  /** Only in plans from before 2026-12-29. The life check is part of the look ahead now. */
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
  | 'first_time'
  /** Every question with its answer. */
  | 'review'
  | 'card'
  | 'stamps'
  | 'stamp_card'
  /** What the deck is for. Comes up once, when the first run ends. */
  | 'deck'
  /** Only in plans from before 2026-12-28, when a goal was copied onto several cards. */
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
  /** 1-10: how close today is to the ideal self, on gut feel; 0 = not scored yet. */
  score: number
  /** A pillar in the person's own words, kept apart from the listed ones even while it is typed ("Home" on the way to "Homework"). */
  own?: boolean
  /** What their ideal self has or does here. Each line finishes "I'm someone who ...": see lib/ideal.ts. */
  ideal?: string[]
  /** What they have or do now. Finishes "Today I ...". */
  today?: string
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
  /** The due date still follows the first time, because nobody picked it by hand. */
  dueAuto?: boolean
  /** Whether a friend could say yes or no that day, by the person's own judgment. */
  checkable?: boolean
  /** What a friend could look at or count, when the text alone is hard to check. */
  proof?: string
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
  /** For something that scares them: whether there is danger in it. */
  danger?: boolean
}

/** The first session, picked while planning. */
export interface FirstTime {
  date: DateString
}

export interface Goal {
  id: string
  title: string
  /** For a goal to stop or cut down on something: what to do in its place. */
  instead?: string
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
  firstTime?: FirstTime
  /** The person who will see the card and ask about it. */
  witness?: string
  /** Milestones on the stamp card, one for each spot, in order. A blank one is still to be named. */
  stampSteps?: string[]
  /** Spots on the stamp card. Ten unless someone chose five. */
  stampCount?: 5 | 10
  /** How the person would like to celebrate a full stamp card. */
  celebration?: string
  /** Group questions that have come up already, by id: see lib/group.ts. */
  groupAsked?: string[]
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
  | 'scared'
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

/** A flash card in the person's own words: a thought that stops them, and what they would tell a friend who had it. */
export interface OwnMoment {
  thought: string
  answer: string
}

export interface Deck {
  values: string[]
  mission?: string
  proof: string[]
  /** Ready-made cards for hard moments they picked, by id: see lib/moments.ts. */
  moments?: string[]
  ownMoments?: OwnMoment[]
}

/** Optional answers about the year before the plan's. */
export interface LookBack {
  proud?: string
  hard?: string
  learned?: string
  leaving?: string
  movie?: string
}

/** A part of life to bring closer to the ideal self, and what has to happen this year for that. */
export interface AreaWish {
  area: string
  wish: string
}

/** Optional answers about the year being planned. Each one is used somewhere: see lib/ahead.ts. */
export interface LookAhead {
  /** Only in plans from before 2026-12-30. The ideal self covers it now. */
  proud?: string
  areas?: AreaWish[]
  putOff?: string
  sayNo?: string
  obstacle?: string
  movie?: string
}

export interface ZazenPlan {
  version: 1
  createdAt: Timestamp
  updatedAt: Timestamp
  /** The year being planned. */
  year: number
  /** The day the plan was begun. In plans from before 2026-12-29, January 1 for one made in December. */
  startDate: DateString
  steps: Record<StepId, StepStatus>
  /** Who is planning. Friends share a room, not data: it only changes what the planner says. */
  company?: 'solo' | 'friends'
  /** `[0]` holds the pillars the person chose, with their life check scores: see lib/pillars.ts. */
  wheel: WheelSnapshot[]
  deck: Deck
  /** Absent until something is written on the look back page. */
  lookBack?: LookBack
  /** Absent until something is written on the look ahead page. */
  lookAhead?: LookAhead
  goals: Goal[]
  // The site plans, it does not track. These three are no longer written or shown,
  // only kept so an older plan or backup loses nothing.
  ticks: Tick[]
  checkIns: CheckInRecord[]
  settings: PlanSettings
}

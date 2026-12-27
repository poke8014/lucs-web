// The guided rules behind every Zazen suggestion. Deterministic and tunable:
// no LLM, nothing leaves the device (ops/HANDOFF.md, decisions table).
// Where the numbers come from: planning/zazen/method.md

import type {
  FrictionCause,
  Goal,
  Habit,
  HabitReview,
  Target,
  WheelSnapshot,
  ZazenPlan,
} from './types'

/** The 80% check: commit only to what you're at least this sure of. */
export const CONFIDENCE_LINE = 80
/** Shrink when the hit rate over the last few weekly reviews drops below this. */
export const STRUGGLE_HIT_RATE = 0.6
/** How many recent weekly reviews the hit rate looks at. */
export const HIT_RATE_WINDOW = 3
/** Grow after this many weeks in a row at or above plan, the last one easy. */
export const EASY_STREAK_WEEKS = 3

// ---------- habit size ----------

/** Sessions a week times the per-session amount (1 when there is no amount). */
export function weeklyVolume(h: Pick<Habit, 'amount' | 'perWeek'>): number {
  return (h.amount ?? 1) * h.perWeek
}

/** Round to whole units, and to the nearest 5 above 20. Never below 1. */
export function roundNice(n: number, mode: 'round' | 'ceil' = 'round'): number {
  const f = mode === 'ceil' ? Math.ceil : Math.round
  const v = n > 20 ? f(n / 5) * 5 : f(n)
  return Math.max(1, v)
}

export function formatAmount(amount: number, unit?: string): string {
  if (unit?.trim() === '$') return `$${amount}`
  return unit ? `${amount} ${unit}` : String(amount)
}

export function formatFrequency(perWeek: number): string {
  if (perWeek >= 7) return 'every day'
  if (perWeek === 1) return 'once a week'
  return `${perWeek} times a week`
}

/** "Transfer to savings, $75 each time, once a week" */
export function describeHabit(h: Pick<Habit, 'action' | 'amount' | 'unit' | 'perWeek'>): string {
  const bits = [h.action.trim() || 'Unnamed habit']
  if (h.amount !== undefined) bits.push(`${formatAmount(h.amount, h.unit)} each time`)
  bits.push(formatFrequency(h.perWeek))
  return bits.join(', ')
}

/**
 * Scale a target by how much the habit feeding it changed in weekly volume.
 * Ira's example: 125 a week toward 1500, shrunk to 75 a week, gives 900.
 */
export function rescaleTarget(
  target: Target,
  before: Pick<Habit, 'amount' | 'perWeek'>,
  after: Pick<Habit, 'amount' | 'perWeek'>,
): Target {
  if (target.amount === undefined) return target
  const ratio = weeklyVolume(after) / weeklyVolume(before)
  if (!Number.isFinite(ratio) || ratio === 1) return target
  return { ...target, amount: roundNice(target.amount * ratio) }
}

/** True when the target can follow this habit's size automatically. */
export function targetFollowsHabit(goal: Goal, habit: Habit): boolean {
  const live = goal.habits.filter((h) => !h.retiredAt)
  return (
    goal.target?.amount !== undefined &&
    habit.amount !== undefined &&
    live.length === 1 &&
    live[0].id === habit.id
  )
}

export interface SizeOption {
  id: string
  label: string
  patch: Partial<Habit>
}

/** Smaller versions of a habit, each strictly smaller than today's plan. */
export function shrinkOptions(h: Habit): SizeOption[] {
  const out: SizeOption[] = []
  const seen = new Set<string>()
  const add = (o: SizeOption) => {
    const key = JSON.stringify(o.patch)
    if (seen.has(key)) return
    seen.add(key)
    out.push(o)
  }
  if (h.amount !== undefined) {
    for (const pct of [0.75, 0.5]) {
      const a = roundNice(h.amount * pct)
      if (a < h.amount) {
        add({
          id: `amount-${pct}`,
          label: `${formatAmount(a, h.unit)} each time instead of ${formatAmount(h.amount, h.unit)}`,
          patch: { amount: a },
        })
      }
    }
  }
  if (h.perWeek > 1) {
    const fewer = [h.perWeek - 1, Math.max(1, Math.ceil(h.perWeek / 2))]
    for (const n of fewer) {
      if (n < h.perWeek) {
        add({
          id: `perweek-${n}`,
          label: `${formatFrequency(n)} instead of ${formatFrequency(h.perWeek)}`,
          patch: { perWeek: n },
        })
      }
    }
  }
  const min = h.minimumVersion.trim()
  if (min && min !== h.action.trim()) {
    add({
      id: 'minimum',
      label: `Make the minimum version the plan: "${min}"`,
      patch: { action: min, amount: undefined, unit: undefined },
    })
  }
  return out
}

/** Bigger versions for a habit that has been easy for a while. */
export function growOptions(h: Habit): SizeOption[] {
  const out: SizeOption[] = []
  if (h.amount !== undefined) {
    const seen = new Set<number>()
    for (const pct of [1.1, 1.25]) {
      const a = roundNice(h.amount * pct, 'ceil')
      if (a > h.amount && !seen.has(a)) {
        seen.add(a)
        out.push({
          id: `amount-${pct}`,
          label: `${formatAmount(a, h.unit)} each time instead of ${formatAmount(h.amount, h.unit)}`,
          patch: { amount: a },
        })
      }
    }
  }
  if (h.perWeek < 7) {
    out.push({
      id: `perweek-${h.perWeek + 1}`,
      label: `${formatFrequency(h.perWeek + 1)} instead of ${formatFrequency(h.perWeek)}`,
      patch: { perWeek: h.perWeek + 1 },
    })
  }
  return out
}

export type ConfidenceVerdict = 'unrated' | 'ok' | 'shrink'

export function confidenceVerdict(confidence: number | undefined): ConfidenceVerdict {
  if (confidence === undefined) return 'unrated'
  return confidence >= CONFIDENCE_LINE ? 'ok' : 'shrink'
}

// ---------- weekly reviews ----------

/** This habit's weekly reviews, oldest first. */
export function reviewsFor(plan: ZazenPlan, habitId: string): HabitReview[] {
  return plan.checkIns
    .filter((c) => c.type === 'weekly' && c.habits)
    .sort((a, b) => a.period.localeCompare(b.period))
    .flatMap((c) => c.habits!.filter((r) => r.habitId === habitId))
}

/** Share of planned sessions done over the last few reviews; null with none. */
export function hitRate(reviews: HabitReview[], window = HIT_RATE_WINDOW): number | null {
  const recent = reviews.slice(-window)
  const planned = recent.reduce((s, r) => s + r.planned, 0)
  if (planned === 0) return null
  const done = recent.reduce((s, r) => s + Math.min(r.done, r.planned), 0)
  return done / planned
}

/** Missing once is noise. The last two reviewed weeks both at zero is a pattern. */
export function missedTwice(reviews: HabitReview[]): boolean {
  if (reviews.length < 2) return false
  return reviews.slice(-2).every((r) => r.done === 0)
}

export type Adjustment = 'shrink' | 'hold' | 'grow'

/** What to offer for a habit, given its reviews (oldest first, newest included). */
export function adjustmentSuggestion(reviews: HabitReview[]): Adjustment {
  if (reviews.length === 0) return 'hold'
  if (missedTwice(reviews)) return 'shrink'
  const recent = reviews.slice(-HIT_RATE_WINDOW)
  const rate = hitRate(recent)
  if (recent.length >= 2 && rate !== null && rate < STRUGGLE_HIT_RATE) return 'shrink'
  const streak = reviews.slice(-EASY_STREAK_WEEKS)
  if (
    streak.length === EASY_STREAK_WEEKS &&
    streak.every((r) => r.done >= r.planned) &&
    streak[streak.length - 1].felt === 'easy'
  ) {
    return 'grow'
  }
  return 'hold'
}

// ---------- friction ----------

export interface FrictionInfo {
  label: string
  fixes: string[]
  /** Whether a smaller version is part of the answer. */
  offerShrink: boolean
}

export const FRICTION: Record<FrictionCause, FrictionInfo> = {
  no_time: {
    label: 'No time',
    fixes: [
      'Shrink it until it fits the week you actually have, not the week you hoped for.',
      'Attach it to something you already do every day, so it does not need its own slot.',
    ],
    offerShrink: true,
  },
  low_energy: {
    label: 'Too tired',
    fixes: [
      'Move it to the time of day when you have the most energy.',
      'On low days, the minimum version is the whole job. That still counts.',
    ],
    offerShrink: true,
  },
  no_cue: {
    label: 'Forgot',
    fixes: [
      'Give it a cue: "After I (something you always do), I will (the habit)."',
      'Put a visible reminder where the habit happens.',
    ],
    offerShrink: false,
  },
  environment: {
    label: 'Something got in the way',
    fixes: [
      'Make it easier to start: set things out the night before.',
      'Put the distraction out of reach, like the phone in another room.',
    ],
    offerShrink: false,
  },
  too_big: {
    label: 'Felt too big',
    fixes: [
      'Take a smaller version below and rate it again.',
      'Start with a first step that takes two minutes.',
    ],
    offerShrink: true,
  },
  unclear: {
    label: 'Not sure what to do',
    fixes: [
      'Write the very next physical action, not the outcome.',
      'Decide when and where before the week starts.',
    ],
    offerShrink: false,
  },
  lost_why: {
    label: 'Lost the why',
    fixes: [
      "Reread this goal's why card in your deck.",
      'Ask whether this habit still serves the goal. If not, replace it at the monthly check-in.',
    ],
    offerShrink: false,
  },
  life_event: {
    label: 'Life happened',
    fixes: [
      'That is not a habit problem. Do the minimum version until things settle.',
      'If it was a one-off, nothing needs to change.',
    ],
    offerShrink: false,
  },
}

export const FRICTION_CAUSES = Object.keys(FRICTION) as FrictionCause[]

// ---------- choosing ----------

/** Goals connected by "makes easier" edges, as groups of 2 or more ids. */
export function synergyClusters(goals: Goal[]): string[][] {
  const ids = new Set(goals.map((g) => g.id))
  const adj = new Map<string, Set<string>>()
  for (const id of ids) adj.set(id, new Set())
  for (const g of goals) {
    for (const h of g.helps) {
      if (!ids.has(h) || h === g.id) continue
      adj.get(g.id)!.add(h)
      adj.get(h)!.add(g.id)
    }
  }
  const seen = new Set<string>()
  const clusters: string[][] = []
  for (const g of goals) {
    if (seen.has(g.id)) continue
    const stack = [g.id]
    const group: string[] = []
    seen.add(g.id)
    while (stack.length) {
      const id = stack.pop()!
      group.push(id)
      for (const n of adj.get(id)!) {
        if (!seen.has(n)) {
          seen.add(n)
          stack.push(n)
        }
      }
    }
    if (group.length > 1) {
      const order = goals.map((x) => x.id)
      clusters.push(group.sort((a, b) => order.indexOf(a) - order.indexOf(b)))
    }
  }
  return clusters
}

/** How many other goals this one is connected to, in either direction. */
export function synergyDegree(goal: Goal, goals: Goal[]): number {
  const partners = new Set<string>()
  const ids = new Set(goals.map((g) => g.id))
  for (const h of goal.helps) if (ids.has(h) && h !== goal.id) partners.add(h)
  for (const g of goals) if (g.id !== goal.id && g.helps.includes(goal.id)) partners.add(g.id)
  return partners.size
}

/** The lowest-scored areas of a wheel snapshot, lowest first. Unscored (0) areas are ignored. */
export function lowestAreas(snapshot: WheelSnapshot | undefined, n = 2): string[] {
  if (!snapshot) return []
  return snapshot.ratings
    .filter((r) => r.score > 0)
    .sort((a, b) => a.score - b.score)
    .slice(0, n)
    .map((r) => r.area)
}

/** Distinct life areas a set of goals touches. */
export function areasTouched(goals: Goal[]): string[] {
  return Array.from(new Set(goals.map((g) => g.area).filter((a): a is string => !!a)))
}

export const FOCUS_AREA_LIMIT = 3

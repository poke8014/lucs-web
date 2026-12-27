// Pure operations for living with the plan (M2): daily ticks, the
// never-miss-twice nudge, check-in records, habit replacement, closing a
// 90-day target, the card deck, and the half-year wheel comparison.

import { addDays, formatLong, weekStart } from './dates'
import { activeHabits, fundedGoals, newHabit, updateGoal } from './plan'
import { describeHabit, formatAmount, formatFrequency } from './rules'
import { stampLines } from './stamps'
import type {
  CheckInRecord,
  DateString,
  Habit,
  Target,
  Tick,
  Timestamp,
  WheelRating,
  ZazenPlan,
} from './types'

// ---------- ticks ----------

export function tickOn(plan: ZazenPlan, habitId: string, date: DateString): Tick | undefined {
  return plan.ticks.find((t) => t.habitId === habitId && t.date === date)
}

/** Tap a day: nothing -> done -> minimum version -> nothing. */
export function cycleTick(plan: ZazenPlan, habitId: string, date: DateString): ZazenPlan {
  const current = tickOn(plan, habitId, date)
  const rest = plan.ticks.filter((t) => !(t.habitId === habitId && t.date === date))
  if (!current) return { ...plan, ticks: [...rest, { habitId, date, kind: 'full' }] }
  if (current.kind === 'full') return { ...plan, ticks: [...rest, { habitId, date, kind: 'minimum' }] }
  return { ...plan, ticks: rest }
}

/** Set (or clear, with null) the tick for one day. */
export function setTick(
  plan: ZazenPlan,
  habitId: string,
  date: DateString,
  kind: Tick['kind'] | null,
): ZazenPlan {
  const rest = plan.ticks.filter((t) => !(t.habitId === habitId && t.date === date))
  return { ...plan, ticks: kind ? [...rest, { habitId, date, kind }] : rest }
}

/** The seven dates of the Monday-to-Sunday week containing `date`. */
export function weekDates(date: DateString): DateString[] {
  const start = weekStart(date)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

/** Days ticked (done or minimum) in the week starting on `monday`. */
export function ticksInWeek(plan: ZazenPlan, habitId: string, monday: DateString): number {
  const end = addDays(monday, 6)
  return plan.ticks.filter((t) => t.habitId === habitId && t.date >= monday && t.date <= end).length
}

export type Nudge = 'yesterday' | 'last_week' | null

/**
 * Never miss twice. For a daily habit someone ticks: yesterday is empty but
 * the days before it weren't. For any habit: last week's review was a zero.
 * Either way the message is the same: today counts, the minimum is fine.
 */
export function missNudge(plan: ZazenPlan, habit: Habit, today: DateString): Nudge {
  if (habit.perWeek >= 7) {
    const yesterday = addDays(today, -1)
    const ticked = (d: DateString) => !!tickOn(plan, habit.id, d)
    const usesTicks = [2, 3, 4, 5, 6, 7].some((n) => ticked(addDays(today, -n)))
    if (usesTicks && !ticked(yesterday) && !ticked(today)) return 'yesterday'
  }
  const lastWeek = addDays(weekStart(today), -7)
  const review = plan.checkIns
    .find((c) => c.type === 'weekly' && c.period === lastWeek)
    ?.habits?.find((r) => r.habitId === habit.id)
  if (review && review.done === 0 && ticksInWeek(plan, habit.id, weekStart(today)) === 0) {
    return 'last_week'
  }
  return null
}

// ---------- check-ins ----------

/** Save a review, replacing an earlier one for the same type and period. */
export function recordCheckIn(plan: ZazenPlan, record: CheckInRecord): ZazenPlan {
  return {
    ...plan,
    checkIns: [
      ...plan.checkIns.filter((c) => !(c.type === record.type && c.period === record.period)),
      record,
    ],
  }
}

/** Retire a habit and put a new one in its place, keeping the trail. */
export function replaceHabit(
  plan: ZazenPlan,
  goalId: string,
  habitId: string,
  action: string,
  now: Timestamp,
): ZazenPlan {
  const goal = plan.goals.find((g) => g.id === goalId)
  const old = goal?.habits.find((h) => h.id === habitId)
  if (!goal || !old || !action.trim()) return plan
  const fresh: Habit = {
    ...newHabit(action.trim()),
    perWeek: old.perWeek,
    focusMonth: old.focusMonth,
    history: [{ at: now, kind: 'replace', from: describeHabit(old), to: action.trim() }],
  }
  return updateGoal(plan, goalId, {
    habits: [
      ...goal.habits.map((h) => (h.id === habitId ? { ...h, retiredAt: now, focusMonth: undefined } : h)),
      fresh,
    ],
  })
}

/** Note a habit decision that changed nothing (monthly "keep"). */
export function keepHabit(plan: ZazenPlan, goalId: string, habitId: string, now: Timestamp, reason?: string): ZazenPlan {
  const goal = plan.goals.find((g) => g.id === goalId)
  const habit = goal?.habits.find((h) => h.id === habitId)
  if (!goal || !habit) return plan
  const d = describeHabit(habit)
  return updateGoal(plan, goalId, {
    habits: goal.habits.map((h) =>
      h.id === habitId ? { ...h, history: [...h.history, { at: now, kind: 'keep', from: d, to: d, reason }] } : h,
    ),
  })
}

/** Score the current 90-day target, file it, and set the next one (if given). */
export function closeTarget(
  plan: ZazenPlan,
  goalId: string,
  result: NonNullable<Target['result']>,
  next?: Target,
): ZazenPlan {
  const goal = plan.goals.find((g) => g.id === goalId)
  if (!goal?.target) return plan
  return updateGoal(plan, goalId, {
    pastTargets: [...goal.pastTargets, { ...goal.target, result }],
    target: next && next.text.trim() ? next : undefined,
  })
}

// ---------- the deck ----------

export interface DeckCard {
  id: string
  head: string
  lines: string[]
  /** Which goal a card belongs to, for grouping. */
  goalId?: string
  /** Draw the ten stamp spots above the lines. */
  stamps?: boolean
  /** This is the back of the card before it. */
  back?: boolean
}

/**
 * The cards to reread: permanent ones first (why you're here, values, proof),
 * then each funded goal (finish line, why, future self), then the weekly
 * habits with their worst-day versions and the goal's stamp card. Empty cards are left out.
 */
export function buildDeck(plan: ZazenPlan): DeckCard[] {
  const cards: DeckCard[] = [
    {
      id: 'start',
      head: 'Start here',
      lines: ['You opened this, which means you care.', 'That is enough to begin today.'],
    },
  ]
  const values = [plan.deck.mission, ...plan.deck.values].filter((x): x is string => !!x?.trim())
  if (values.length) cards.push({ id: 'values', head: 'What I stand for', lines: values })
  const proof = plan.deck.proof.filter((x) => x.trim())
  if (proof.length) {
    cards.push({ id: 'proof', head: 'I have done hard things', lines: [...proof, 'I can do it again.'] })
  }
  for (const g of fundedGoals(plan)) {
    const finish = [g.endResult, g.target?.text && targetLine(g.target)].filter((x): x is string => !!x?.trim())
    cards.push({ id: `${g.id}-goal`, head: g.title, lines: finish, goalId: g.id })
    const why = g.why.filter((w) => w.trim())
    if (why.length || g.feeling?.trim()) {
      cards.push({
        id: `${g.id}-why`,
        head: `Why: ${g.title}`,
        lines: [...why, ...(g.feeling?.trim() ? [`I want to feel ${softCase(g.feeling.trim())}.`] : [])],
        goalId: g.id,
      })
    }
    const who = g.identity.filter((x) => x.trim())
    if (who.length) {
      cards.push({
        id: `${g.id}-who`,
        head: 'Who I am becoming',
        lines: who.map((x) => `I'm someone who ${x.trim()}`),
        goalId: g.id,
      })
    }
  }
  for (const g of fundedGoals(plan)) {
    const habits = activeHabits(g)
    for (const h of habits) cards.push(habitCard(h, g.id))
    // The stamp card belongs to the paper run, so it joins the deck once that has been started.
    if (habits.length === 0 || plan.steps.stamps === 'todo') continue
    cards.push({
      id: `${g.id}-stamps`,
      head: `Stamp card: ${g.title}`,
      lines: [`At ten: ${g.celebration?.trim() || 'celebrate with the group'}`],
      goalId: g.id,
      stamps: true,
    })
    cards.push({ id: `${g.id}-steps`, head: 'What earns a stamp', lines: stampLines(g), goalId: g.id, back: true })
  }
  return cards
}

function habitCard(h: Habit, goalId: string): DeckCard {
  const lines = [`${h.action.trim() || 'Unnamed habit'}${h.amount !== undefined ? `, ${formatAmount(h.amount, h.unit)}` : ''}`]
  if (h.cue?.trim()) lines.push(`When: ${h.cue.trim()}`)
  if (h.minimumVersion.trim()) lines.push(`Worst day: ${h.minimumVersion.trim()}`)
  return { id: `${h.id}-habit`, head: capitalize(formatFrequency(h.perWeek)), lines, goalId }
}

function targetLine(t: Target): string {
  const what = t.amount !== undefined ? `${t.text} (${formatAmount(t.amount, t.unit)})` : t.text
  return `By ${formatLong(t.due)}: ${what}`
}

/** "Calm" -> "calm" for mid-sentence use; leaves "NYC" and "I" alone. */
function softCase(s: string): string {
  if (s.length > 1 && s[1] === s[1].toLowerCase() && s[0] !== 'I') return s.charAt(0).toLowerCase() + s.slice(1)
  return s
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// ---------- half-year wheel ----------

export interface AreaDelta {
  area: string
  before: number
  after: number
  delta: number
}

/** Compare a new wheel against the baseline, by area name. Unscored areas are skipped. */
export function wheelDelta(baseline: WheelRating[], latest: WheelRating[]): AreaDelta[] {
  const before = new Map(baseline.filter((r) => r.score > 0).map((r) => [r.area, r.score]))
  return latest
    .filter((r) => r.score > 0 && before.has(r.area))
    .map((r) => ({ area: r.area, before: before.get(r.area)!, after: r.score, delta: r.score - before.get(r.area)! }))
}

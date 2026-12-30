// localStorage persistence and the JSON backup format. Same pattern as
// Sunshower's site profile: versioned key, shape guard, fall back to an empty
// plan on anything unexpected, never throw into the UI.

import { emptyPlan, STEP_IDS } from './plan'
import { isDateString } from './dates'
import type { Deck, FirstTime, Goal, Habit, LookAhead, LookBack, StepId, WheelRating, WheelSnapshot, ZazenPlan } from './types'

export const STORAGE_KEY = 'zazen.plan.v1'
export const EXPORT_APP = 'zazen'
export const EXPORT_VERSION = 1

type Obj = Record<string, unknown>

function isObj(v: unknown): v is Obj {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function arr<T>(v: unknown, keep: (x: unknown) => x is T): T[] {
  return Array.isArray(v) ? v.filter(keep) : []
}

function isString(v: unknown): v is string {
  return typeof v === 'string'
}

/** Minimum shape needed to trust a stored plan. */
export function isPlanShaped(value: unknown): value is ZazenPlan {
  if (!isObj(value)) return false
  return (
    value.version === 1 &&
    typeof value.year === 'number' &&
    typeof value.startDate === 'string' &&
    isObj(value.steps) &&
    Array.isArray(value.goals)
  )
}

function normalizeHabit(h: Obj): Habit | null {
  if (!isString(h.id)) return null
  const perWeek = typeof h.perWeek === 'number' ? Math.min(7, Math.max(1, Math.round(h.perWeek))) : 3
  return {
    ...(h as unknown as Habit),
    action: isString(h.action) ? h.action : '',
    perWeek,
    minimumVersion: isString(h.minimumVersion) ? h.minimumVersion : '',
    history: Array.isArray(h.history) ? (h.history as Habit['history']) : [],
  }
}

function normalizeFirstTime(v: unknown): FirstTime | undefined {
  if (!isObj(v) || !isDateString(v.date)) return undefined
  // Plans saved earlier may hold a time of day, which is no longer asked.
  return { date: v.date }
}

/** What the walkthrough was before it ended on one card. */
const OLD_WALKTHROUGH: StepId[] = ['first_goal', 'why', 'target', 'habits', 'worst_day', 'identity', 'premortem']

function normalizeGoal(g: Obj): Goal | null {
  if (!isString(g.id) || !isString(g.title)) return null
  const habits = arr(g.habits, isObj)
    .map(normalizeHabit)
    .filter((h): h is Habit => h !== null)
  return {
    ...(g as unknown as Goal),
    status: isString(g.status) ? (g.status as Goal['status']) : 'candidate',
    helps: arr(g.helps, isString),
    why: arr(g.why, isString),
    identity: arr(g.identity, isString),
    pastTargets: Array.isArray(g.pastTargets) ? (g.pastTargets as Goal['pastTargets']) : [],
    milestones: Array.isArray(g.milestones) ? (g.milestones as Goal['milestones']) : [],
    premortem: Array.isArray(g.premortem) ? (g.premortem as Goal['premortem']) : [],
    habits,
    ...(g.stampSteps !== undefined ? { stampSteps: arr(g.stampSteps, isString) } : {}),
    stampCount: g.stampCount === 5 || g.stampCount === 10 ? g.stampCount : undefined,
    ...(g.groupAsked !== undefined ? { groupAsked: arr(g.groupAsked, isString) } : {}),
    celebration: isString(g.celebration) ? g.celebration : undefined,
    instead: isString(g.instead) ? g.instead : undefined,
    witness: isString(g.witness) ? g.witness : undefined,
    firstTime: normalizeFirstTime(g.firstTime),
  }
}

const LOOK_BACK_KEYS: (keyof LookBack)[] = ['proud', 'hard', 'learned', 'leaving', 'movie']

function normalizeLookBack(v: unknown): LookBack | undefined {
  if (!isObj(v)) return undefined
  const out: LookBack = {}
  for (const key of LOOK_BACK_KEYS) {
    const answer = v[key]
    if (isString(answer)) out[key] = answer
  }
  return out
}

const LOOK_AHEAD_KEYS: Exclude<keyof LookAhead, 'areas'>[] = ['proud', 'putOff', 'sayNo', 'obstacle', 'movie']

function normalizeLookAhead(v: unknown): LookAhead | undefined {
  if (!isObj(v)) return undefined
  const out: LookAhead = {}
  for (const key of LOOK_AHEAD_KEYS) {
    const answer = v[key]
    if (isString(answer)) out[key] = answer
  }
  if (Array.isArray(v.areas)) {
    out.areas = arr(v.areas, isObj)
      .filter((a) => isString(a.area))
      .map((a) => ({ area: a.area as string, wish: isString(a.wish) ? a.wish : '' }))
  }
  return out
}

function normalizePillar(r: Obj): WheelRating {
  return {
    ...(r as unknown as WheelRating),
    score: typeof r.score === 'number' ? r.score : 0,
    ...(r.ideal !== undefined ? { ideal: arr(r.ideal, isString) } : {}),
    today: isString(r.today) ? r.today : undefined,
  }
}

function normalizeWheel(v: unknown): WheelSnapshot[] {
  return arr(v, isObj).map((s) => ({
    ...(s as unknown as WheelSnapshot),
    ratings: arr(s.ratings, isObj)
      .filter((r) => isString(r.area))
      .map(normalizePillar),
  }))
}

function normalizeDeck(v: unknown): Deck {
  const deck = isObj(v) ? v : {}
  return {
    values: arr(deck.values, isString),
    proof: arr(deck.proof, isString),
    mission: isString(deck.mission) ? deck.mission : undefined,
    ...(deck.moments !== undefined ? { moments: arr(deck.moments, isString) } : {}),
    ...(deck.ownMoments !== undefined
      ? {
          ownMoments: arr(deck.ownMoments, isObj)
            .filter((m) => isString(m.thought))
            .map((m) => ({ thought: m.thought as string, answer: isString(m.answer) ? m.answer : '' })),
        }
      : {}),
  }
}

/**
 * Fill in anything missing so the UI can trust every field. Unknown extra
 * fields are kept as-is (a newer build may have written them).
 */
export function normalizePlan(raw: ZazenPlan, fallback: ZazenPlan): ZazenPlan {
  const r = raw as unknown as Obj
  const steps = { ...fallback.steps }
  if (isObj(r.steps)) {
    for (const id of STEP_IDS) {
      const s = r.steps[id]
      if (s === 'todo' || s === 'done' || s === 'skipped') steps[id] = s
    }
    // Steps added after a plan was saved must not send someone back through the walkthrough.
    if (!('first_goal' in r.steps) && steps.goals !== 'todo') steps.first_goal = 'skipped'
    for (const id of ['stamps', 'cards'] as const) {
      if (!(id in r.steps) && steps.premortem !== 'todo') steps[id] = 'skipped'
    }
    if (!('company' in r.steps)) {
      if (steps.first_goal !== 'todo') steps.company = 'skipped'
      if (OLD_WALKTHROUGH.every((id) => steps[id] !== 'todo')) steps.first_time = steps.card = 'skipped'
    }
    // The page with every answer came in just before the card (2026-12-30).
    if (!('review' in r.steps) && steps.card !== 'todo') steps.review = 'skipped'
  }
  const settings = isObj(r.settings) ? r.settings : {}
  return {
    ...fallback,
    ...raw,
    steps,
    company: r.company === 'solo' || r.company === 'friends' ? r.company : undefined,
    wheel: normalizeWheel(r.wheel),
    deck: normalizeDeck(r.deck),
    lookBack: normalizeLookBack(r.lookBack),
    lookAhead: normalizeLookAhead(r.lookAhead),
    goals: arr(r.goals, isObj)
      .map(normalizeGoal)
      .filter((g): g is Goal => g !== null),
    ticks: Array.isArray(r.ticks) ? (r.ticks as ZazenPlan['ticks']) : [],
    checkIns: Array.isArray(r.checkIns) ? (r.checkIns as ZazenPlan['checkIns']) : [],
    settings: {
      reviewDay:
        typeof settings.reviewDay === 'number' ? settings.reviewDay : fallback.settings.reviewDay,
      reviewTime: isString(settings.reviewTime)
        ? settings.reviewTime
        : fallback.settings.reviewTime,
    },
  }
}

/** Parse stored JSON into a plan, or null when it isn't one we can read. */
export function parseStoredPlan(raw: string, fallback: ZazenPlan): ZazenPlan | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isPlanShaped(parsed)) return null
    return normalizePlan(parsed, fallback)
  } catch {
    return null
  }
}

export function loadPlan(fallback: ZazenPlan): ZazenPlan {
  if (typeof window === 'undefined') return fallback
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return fallback
  }
  if (!raw) return fallback
  return parseStoredPlan(raw, fallback) ?? fallback
}

export function savePlan(plan: ZazenPlan): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...plan, updatedAt: new Date().toISOString() }),
    )
  } catch {
    // Quota or private-mode restrictions: the plan lives in memory for this visit.
  }
}

// ---------- backup file ----------

export function exportPlanJson(plan: ZazenPlan, now: string): string {
  return JSON.stringify(
    { app: EXPORT_APP, exportVersion: EXPORT_VERSION, exportedAt: now, plan },
    null,
    2,
  )
}

export type ImportResult =
  | { ok: true; plan: ZazenPlan }
  | { ok: false; error: 'not_json' | 'not_zazen' | 'newer_version' | 'bad_plan' }

export function importPlanJson(json: string, fallback: ZazenPlan): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return { ok: false, error: 'not_json' }
  }
  if (!isObj(parsed) || parsed.app !== EXPORT_APP) return { ok: false, error: 'not_zazen' }
  if (typeof parsed.exportVersion !== 'number' || parsed.exportVersion > EXPORT_VERSION) {
    return { ok: false, error: 'newer_version' }
  }
  if (!isPlanShaped(parsed.plan)) return { ok: false, error: 'bad_plan' }
  return { ok: true, plan: normalizePlan(parsed.plan, fallback) }
}

export const IMPORT_ERRORS: Record<Exclude<ImportResult, { ok: true }>['error'], string> = {
  not_json: 'That file is not JSON. Pick the .json file Zazen exported.',
  not_zazen: 'That JSON file did not come from Zazen.',
  newer_version: 'That backup came from a newer version of Zazen than this one.',
  bad_plan: 'That backup is missing parts of the plan, so it was not loaded.',
}

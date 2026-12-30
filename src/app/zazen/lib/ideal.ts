// The ideal self: what someone would have and do in each of their pillars, and
// the cards those lines become. Each line finishes "I'm someone who ...", where
// it is written and on its card, and "My ideal self ..." where it is read back,
// so nothing has to rewrite it. The lines are stored with their pillar: see
// lib/pillars.ts. Pure logic.

import { pillarsOf } from './pillars'
import { fundedGoals } from './plan'
import type { WheelRating, ZazenPlan } from './types'

/** Lines for one pillar. */
export const MAX_IDEALS = 3
/** Short enough to copy, and to read at a glance on an index card. */
export const IDEAL_LENGTH = 120

/** "It rains" -> "it rains" for mid-sentence use; leaves "NYC", "I" and "I'm" alone. */
function softCase(s: string): string {
  if (s.length > 1 && s[1] === s[1].toLowerCase() && !/^I\b/.test(s)) return s.charAt(0).toLowerCase() + s.slice(1)
  return s
}

/** What is written about the ideal self in one pillar, without the blank lines. */
export function idealLines(pillar: Pick<WheelRating, 'ideal'> | undefined): string[] {
  return (pillar?.ideal ?? []).map((line) => line.trim()).filter(Boolean)
}

/** The same lines, to read after "My ideal self". Each starts with a verb, so several make one sentence. */
export function readBack(pillar: Pick<WheelRating, 'ideal'> | undefined): string[] {
  return idealLines(pillar).map((line) => softCase(line.replace(/[\s.,]+$/, '')))
}

/** What they have or do now, to read after "Today I". People often write that "I" again. */
export function readToday(pillar: Pick<WheelRating, 'today'> | undefined): string {
  return softCase((pillar?.today ?? '').trim().replace(/^i\s+/i, ''))
}

/** The pillar a goal belongs to, if someone chose one by that name. */
export function pillarFor(plan: ZazenPlan, area: string | undefined): WheelRating | undefined {
  const name = area?.trim()
  return name ? pillarsOf(plan).find((r) => r.area.trim() === name) : undefined
}

export function hasIdeal(plan: ZazenPlan): boolean {
  return pillarsOf(plan).some((r) => r.area.trim() && idealLines(r).length > 0)
}

/**
 * "runs before work" -> "I’m someone who runs before work." It is said as if it
 * is already true (Luc, 2026-12-29). A line that speaks as "I" is one already.
 */
export function affirmation(line: string): string {
  const said = line
    .trim()
    .replace(/^(?:my ideal self|(?:i['’]m |i am )?someone who)\s+/i, '')
    .replace(/[\s.]+$/, '')
  if (/^i(?:['’](?:m|ve|ll|d))?\s/i.test(said)) return end(said.charAt(0).toUpperCase() + said.slice(1))
  // Phones start every line with a capital.
  return end(`I’m someone who ${softCase(said)}`)
}

function end(sentence: string): string {
  return /[!?]$/.test(sentence) ? sentence : `${sentence}.`
}

/** What goes on the cards, in the order of the pillars. The same words make one card. */
export function affirmations(plan: ZazenPlan): string[] {
  const lines = [
    ...pillarsOf(plan)
      .filter((r) => r.area.trim())
      .flatMap(idealLines),
    // Until 2026-12-30 each goal asked who someone had become once it was done.
    ...fundedGoals(plan).flatMap((g) => g.identity.filter((line) => line.trim())),
  ]
  return [...new Set(lines.map(affirmation))]
}

// The look ahead: a few answers about the year being planned, and where each one
// goes. Nothing is asked for its own sake:
//   areas, putOff        -> ideas to tap on the list of other goals
//   areas, sayNo         -> shown while choosing what to fund
//   obstacle             -> shown when a goal asks what will get in the way
//   movie                -> the name of the year, on the plan page
// Pure logic.

import { hasIdeal } from './ideal'
import { areaNames, hasPillars } from './pillars'
import { FOCUS_AREA_LIMIT } from './rules'
import type { AreaWish, LookAhead, ZazenPlan } from './types'

/** As long as a goal's title may be, because these answers can become one. */
export const IDEA_LENGTH = 140

export interface GoalIdea {
  title: string
  area?: string
}

const same = (s: string) => s.trim().toLowerCase()

/** Answers that could be a goal, minus the ones already on the list. */
export function goalIdeas(plan: ZazenPlan): GoalIdea[] {
  const { proud, areas = [], putOff } = plan.lookAhead ?? {}
  const seen = new Set(plan.goals.map((g) => same(g.title)))
  const ideas: GoalIdea[] = [
    { title: proud ?? '' },
    ...areas.map((a) => ({ title: a.wish, area: a.area })),
    { title: putOff ?? '' },
  ]
  return ideas.flatMap((idea) => {
    const key = same(idea.title)
    if (!key || seen.has(key)) return []
    seen.add(key)
    return [{ ...idea, title: idea.title.trim() }]
  })
}

/** Pick a part of life or let it go. Never more than the few a year has room for. */
export function toggleArea(areas: AreaWish[], area: string, wish = ''): AreaWish[] {
  if (areas.some((a) => a.area === area)) return areas.filter((a) => a.area !== area)
  return areas.length < FOCUS_AREA_LIMIT ? [...areas, { area, wish }] : areas
}

/** What to offer when asking where the energy should go. One already picked stays, even if it is no longer a pillar. */
export function areaChoices(plan: ZazenPlan): string[] {
  const picked = (plan.lookAhead?.areas ?? []).map((a) => a.area)
  return [...new Set([...areaNames(plan), ...picked])]
}

/** Where the look ahead begins: with the parts of a life, then the ideal self, unless they have been there already. */
export function lookAheadStart(plan: ZazenPlan): string {
  if (hasIdeal(plan) || hasLookedAhead(plan.lookAhead)) return '/zazen/look-ahead'
  return hasPillars(plan) ? '/zazen/look-ahead/ideal-self' : '/zazen/look-ahead/pillars'
}

/** Whether there is anything to come back to. */
export function hasLookedAhead(ahead: LookAhead | undefined): boolean {
  if (!ahead) return false
  const { areas = [], ...answers } = ahead
  return areas.length > 0 || Object.values(answers).some((a) => a?.trim())
}

// The look ahead: a few answers about the year being planned, and where each one
// goes. Nothing is asked for its own sake:
//   proud, areas, putOff -> ideas to tap on the list of other goals
//   areas, sayNo         -> shown while choosing what to fund
//   obstacle             -> shown when a goal asks what will get in the way
//   movie                -> the name of the year, on the plan page
// Pure logic.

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

/** Whether there is anything to come back to. */
export function hasLookedAhead(ahead: LookAhead | undefined): boolean {
  if (!ahead) return false
  const { areas = [], ...answers } = ahead
  return areas.length > 0 || Object.values(answers).some((a) => a?.trim())
}

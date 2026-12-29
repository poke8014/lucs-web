// The parts of a life, as the read before the look ahead describes them, and
// the ones a person chose as their own pillars. The choice is stored as the
// baseline of the life check (`wheel[0]`), at score 0 until it is scored, so
// every page that offers parts of life offers theirs. Pure logic.

import type { Timestamp, WheelRating, ZazenPlan } from './types'

export interface LifeArea {
  name: string
  about: string
  /** Something to notice while reading. The page never asks for the answer. */
  ask: string
}

/** Our own list and words. Where it comes from: planning/zazen/method.md. */
export const LIFE_AREAS: LifeArea[] = [
  {
    name: 'Health',
    about: 'Sleep, food, movement, and the checkup you keep meaning to book. How your mind is doing belongs here too.',
    ask: 'Does your body get what it needs in an ordinary week?',
  },
  {
    name: 'Work',
    about: 'A job, a business, studies, caring for someone, or what fills your days after a career. It is more than pay and titles.',
    ask: 'Is it the right amount, and are you still learning?',
  },
  {
    name: 'Money',
    about: 'What comes in, what goes out, and how calm you feel about the difference.',
    ask: 'Could you handle a surprise bill without losing sleep?',
  },
  {
    name: 'Family and friends',
    about: 'The people you would call first, with good news or bad.',
    ask: 'When did you last see them with nothing to get done?',
  },
  {
    name: 'Love',
    about: 'A partner, dating, or being content on your own.',
    ask: 'What does this part look like when it is going well?',
  },
  {
    name: 'Growth',
    about: 'Learning for its own sake: a language, an instrument, a stack of books, a place you have never been.',
    ask: 'What are you curious about right now?',
  },
  {
    name: 'Fun',
    about: 'What you do only because you like it. It is an easy part to drop when a year gets busy.',
    ask: 'What would you do with a free Saturday?',
  },
  {
    name: 'Home',
    about: 'The place you live, and how it feels to walk in the door.',
    ask: 'Does it help you rest, or does it hand you a list?',
  },
  {
    name: 'Community',
    about: 'Neighbors, a team, a club, a cause, anywhere people know your name.',
    ask: 'Where do you feel you belong?',
  },
  {
    name: 'Meaning',
    about: 'Faith, a practice, time in nature, the values you try to live by.',
    ask: 'What makes a day feel like it counted?',
  },
]

export const MAX_PILLARS = 10

const ORDER = LIFE_AREAS.map((a) => a.name)

/** In the person's own words. Before `own` existed an area could be renamed, so a name that isn't listed counts too. */
export function isOwn(r: WheelRating): boolean {
  return !!r.own || !ORDER.includes(r.area)
}

/** The pillars someone chose, or none yet. A line in their own words can still be blank. */
export function pillarsOf(plan: ZazenPlan): WheelRating[] {
  return plan.wheel[0]?.ratings ?? []
}

export function hasPillars(plan: ZazenPlan): boolean {
  return pillarsOf(plan).some((r) => r.area.trim())
}

/** What to offer wherever a part of life can be picked: their pillars, or the whole list until they choose. */
export function areaNames(plan: ZazenPlan): string[] {
  if (!hasPillars(plan)) return ORDER
  return [...new Set(pillarsOf(plan).map((r) => r.area.trim()).filter(Boolean))]
}

export function setPillars(plan: ZazenPlan, ratings: WheelRating[], now: Timestamp): ZazenPlan {
  const [first, ...later] = plan.wheel
  return { ...plan, wheel: [{ takenAt: first?.takenAt || now, ratings }, ...later] }
}

/** Choose a listed part or let it go. Listed ones keep the order of the read, and the person's own come last. */
export function togglePillar(ratings: WheelRating[], name: string, score = 0): WheelRating[] {
  const rest = ratings.filter((r) => isOwn(r) || r.area !== name)
  if (rest.length < ratings.length) return rest
  if (ratings.length >= MAX_PILLARS) return ratings
  const place = (r: WheelRating) => (isOwn(r) ? ORDER.length : ORDER.indexOf(r.area))
  return [...ratings, { area: name, score }].sort((a, b) => place(a) - place(b))
}

/** Replace the pillars in the person's own words. One that is only reworded keeps its score. */
export function writeOwn(ratings: WheelRating[], names: string[]): WheelRating[] {
  const own = ratings.filter(isOwn)
  const removed = names.length < own.length
  return [
    ...ratings.filter((r) => !isOwn(r)),
    ...names.map((area, i) => {
      const before = removed ? own.find((r) => r.area === area) : own[i]
      return { area, score: before?.score ?? 0, own: true }
    }),
  ]
}

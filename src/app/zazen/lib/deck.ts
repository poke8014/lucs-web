// The deck: a pile of cards for each goal that has a plan, the first goal on top,
// and behind them the cards about the person: one for each line about their ideal
// self, and one for each hard moment they picked. Pure logic.

import { goalCard, slipCards, stampCard, stepCards, type GoalCard, type SlipCard, type StampCard, type StepCard } from './card'
import { plannedGoals } from './flow'
import { affirmations } from './ideal'
import { momentCards } from './moments'
import { namedMilestones } from './stamps'
import type { Goal, ZazenPlan } from './types'

/** "I'm someone who ..." on the front. The back is for proof, by hand. */
export interface IdealCard {
  id: string
  kind: 'ideal'
  text: string
}

/** A thought that stops them, and on the back another way to look at it. */
export interface HardMomentCard {
  id: string
  kind: 'moment'
  thought: string
  answer: string
}

/** About the person. Only in plans that wrote these before the deck was one card per goal, and only in print. */
export interface AboutCard {
  id: string
  kind: 'about'
  head: string
  lines: string[]
}

export type DeckCard = GoalCard | StepCard | SlipCard | StampCard | IdealCard | HardMomentCard | AboutCard
export type CardKind = DeckCard['kind']

/** Everything one goal puts in the deck. The card to copy first is on top. */
export function goalCards(goal: Goal): DeckCard[] {
  return [
    goalCard(goal),
    ...stepCards(goal),
    ...slipCards(goal),
    ...(namedMilestones(goal).length > 0 ? [stampCard(goal)] : []),
  ]
}

export function idealCards(plan: ZazenPlan): IdealCard[] {
  return affirmations(plan).map((text, i) => ({ id: `ideal-${i}`, kind: 'ideal', text }))
}

export function hardMomentCards(plan: ZazenPlan): HardMomentCard[] {
  return momentCards(plan.deck).map((m) => ({ ...m, id: `moment-${m.id}`, kind: 'moment' }))
}

function aboutCards({ deck }: ZazenPlan): AboutCard[] {
  const cards: AboutCard[] = [
    { id: 'values', kind: 'about', head: 'What I stand for', lines: [deck.mission ?? '', ...deck.values] },
    { id: 'proof', kind: 'about', head: 'I have done hard things', lines: deck.proof },
  ]
  return cards
    .map((c) => ({ ...c, lines: c.lines.filter((line) => line.trim()) }))
    .filter((c) => c.lines.length > 0)
}

export function buildDeck(plan: ZazenPlan): DeckCard[] {
  return [...plannedGoals(plan).flatMap(goalCards), ...idealCards(plan), ...hardMomentCards(plan), ...aboutCards(plan)]
}

/** Goals with a plan and no milestones yet: the ones a stamp card can still be made for. */
export function goalsToStamp(plan: ZazenPlan): Goal[] {
  return plannedGoals(plan).filter((g) => namedMilestones(g).length === 0)
}

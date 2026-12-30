// The deck: for each goal that has a plan, its card, one for each weekly step and
// its stamp card, the first goal on top. Then one card for each line about the ideal
// self. Every card is a statement, never a question (Luc, 2026-12-30). Pure logic.

import { goalCard, stampCard, stepCards, type GoalCard, type StampCard, type StepCard } from './card'
import { plannedGoals } from './flow'
import { affirmations } from './ideal'
import { namedMilestones } from './stamps'
import type { Goal, ZazenPlan } from './types'

/** "I'm someone who ..." on the front. The back is for proof, by hand. */
export interface IdealCard {
  id: string
  kind: 'ideal'
  text: string
}

/** About the person. Only in plans that wrote these before the deck was one card per goal, and only in print. */
export interface AboutCard {
  id: string
  kind: 'about'
  head: string
  lines: string[]
}

export type DeckCard = GoalCard | StepCard | StampCard | IdealCard | AboutCard
export type CardKind = DeckCard['kind']

/** Everything one goal puts in the deck. The card to copy first is on top. */
export function goalCards(goal: Goal): DeckCard[] {
  return [goalCard(goal), ...stepCards(goal), ...(namedMilestones(goal).length > 0 ? [stampCard(goal)] : [])]
}

export function idealCards(plan: ZazenPlan): IdealCard[] {
  return affirmations(plan).map((text, i) => ({ id: `ideal-${i}`, kind: 'ideal', text }))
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
  return [...plannedGoals(plan).flatMap(goalCards), ...idealCards(plan), ...aboutCards(plan)]
}

/** Goals with a plan and no milestones yet: the ones a stamp card can still be made for. */
export function goalsToStamp(plan: ZazenPlan): Goal[] {
  return plannedGoals(plan).filter((g) => namedMilestones(g).length === 0)
}

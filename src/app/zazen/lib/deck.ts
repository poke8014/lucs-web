// The deck: a daily card for each goal that has a plan, the first goal on top, and
// its stamp card after it once milestones are named. Pure logic.

import { cardFor, stampCardFor, type CardContent, type StampCardContent } from './card'
import { plannedGoals } from './flow'
import { namedMilestones } from './stamps'
import type { ZazenPlan } from './types'

export type DeckCard =
  | { id: string; kind: 'goal'; content: CardContent }
  | { id: string; kind: 'stamps'; content: StampCardContent }
  /** About the person. Only in plans that wrote these before the deck became one card per goal. */
  | { id: string; kind: 'about'; head: string; lines: string[] }

export function buildDeck(plan: ZazenPlan): DeckCard[] {
  const cards = plannedGoals(plan).flatMap((g): DeckCard[] => [
    { id: g.id, kind: 'goal', content: cardFor(g) },
    ...(namedMilestones(g).length > 0 ? [{ id: `${g.id}-stamps`, kind: 'stamps' as const, content: stampCardFor(g) }] : []),
  ])
  const values = [plan.deck.mission ?? '', ...plan.deck.values].filter((x) => x.trim())
  if (values.length) cards.push({ id: 'values', kind: 'about', head: 'What I stand for', lines: values })
  const proof = plan.deck.proof.filter((x) => x.trim())
  if (proof.length) cards.push({ id: 'proof', kind: 'about', head: 'I have done hard things', lines: proof })
  return cards
}

// The deck: one card for each goal that has a plan, the first goal on top. Pure logic.

import { cardFor, type CardContent } from './card'
import { plannedGoals } from './flow'
import type { ZazenPlan } from './types'

export type DeckCard =
  | { id: string; kind: 'goal'; content: CardContent }
  /** About the person. Only in plans that wrote these before the deck became one card per goal. */
  | { id: string; kind: 'about'; head: string; lines: string[] }

export function buildDeck(plan: ZazenPlan): DeckCard[] {
  const cards: DeckCard[] = plannedGoals(plan).map((g) => ({ id: g.id, kind: 'goal', content: cardFor(g) }))
  const values = [plan.deck.mission ?? '', ...plan.deck.values].filter((x) => x.trim())
  if (values.length) cards.push({ id: 'values', kind: 'about', head: 'What I stand for', lines: values })
  const proof = plan.deck.proof.filter((x) => x.trim())
  if (proof.length) cards.push({ id: 'proof', kind: 'about', head: 'I have done hard things', lines: proof })
  return cards
}

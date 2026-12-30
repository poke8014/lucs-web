// The deck: a daily card for each goal that has a plan, the first goal on top, and
// its stamp card after it once milestones are named. Behind those come the cards
// about the person: one for each line about their ideal self, and one for each
// hard moment they picked. Pure logic.

import { cardFor, stampCardFor, type CardContent, type StampCardContent } from './card'
import { plannedGoals } from './flow'
import { affirmations } from './ideal'
import { momentCards } from './moments'
import { namedMilestones } from './stamps'
import type { ZazenPlan } from './types'

export type DeckCard =
  | { id: string; kind: 'goal'; content: CardContent }
  | { id: string; kind: 'stamps'; content: StampCardContent }
  /** "I'm someone who ..." on the front. The back is for proof, by hand. */
  | { id: string; kind: 'ideal'; text: string }
  /** A thought that stops them on the front, another way to look at it on the back. */
  | { id: string; kind: 'moment'; thought: string; answer: string }
  /** About the person. Only in plans that wrote these before the deck became one card per goal. */
  | { id: string; kind: 'about'; head: string; lines: string[] }

export function buildDeck(plan: ZazenPlan): DeckCard[] {
  const cards = plannedGoals(plan).flatMap((g): DeckCard[] => [
    { id: g.id, kind: 'goal', content: cardFor(g) },
    ...(namedMilestones(g).length > 0 ? [{ id: `${g.id}-stamps`, kind: 'stamps' as const, content: stampCardFor(g) }] : []),
  ])
  cards.push(
    ...affirmations(plan).map((text, i): DeckCard => ({ id: `ideal-${i}`, kind: 'ideal', text })),
    ...momentCards(plan.deck).map((m): DeckCard => ({ ...m, id: `moment-${m.id}`, kind: 'moment' })),
  )
  const values = [plan.deck.mission ?? '', ...plan.deck.values].filter((x) => x.trim())
  if (values.length) cards.push({ id: 'values', kind: 'about', head: 'What I stand for', lines: values })
  const proof = plan.deck.proof.filter((x) => x.trim())
  if (proof.length) cards.push({ id: 'proof', kind: 'about', head: 'I have done hard things', lines: proof })
  return cards
}

import type { ReactElement } from 'react'
import CardFace from './CardFace'
import type { DeckCard } from './lib/deck'
import { CardBack, CardFront } from './OneCard'
import { AffirmationFront, AnswerBack, ThoughtFront } from './PersonCards'
import StampCard from './StampCard'

/** The sides of a card that have words on them. */
function printedSides(c: DeckCard): ReactElement[] {
  switch (c.kind) {
    case 'goal':
      return [<CardFront key="front" card={c.content} print />, <CardBack key="back" card={c.content} print />]
    case 'stamps':
      return [<StampCard key="stamps" card={c.content} print />]
    case 'ideal':
      // Its back is for proof, which is written by hand.
      return [<AffirmationFront key="front" text={c.text} print />]
    case 'moment':
      return [<ThoughtFront key="front" thought={c.thought} print />, <AnswerBack key="back" answer={c.answer} print />]
    case 'about':
      return [<CardFace key="about" card={c} />]
  }
}

/** Every card, for the printer only: daily cards front and back, then the rest. */
export default function PrintDeck({ cards }: { cards: DeckCard[] }) {
  return (
    <section className="zz-print-only" aria-hidden="true">
      <div className="zz-print-grid">
        {cards.flatMap((c) =>
          printedSides(c).map((side) => (
            <div key={`${c.id}-${side.key}`} className="zz-print-card">
              {side}
            </div>
          )),
        )}
      </div>
    </section>
  )
}

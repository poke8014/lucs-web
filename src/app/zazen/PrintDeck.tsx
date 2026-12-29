import CardFace from './CardFace'
import type { DeckCard } from './lib/deck'
import { CardBack, CardFront } from './OneCard'
import StampCard from './StampCard'

/** Every card, for the printer only: daily cards front and back, then the rest. */
export default function PrintDeck({ cards }: { cards: DeckCard[] }) {
  return (
    <section className="zz-print-only" aria-hidden="true">
      <div className="zz-print-grid">
        {cards.flatMap((c) => {
          const faces =
            c.kind === 'goal'
              ? [<CardFront key="front" card={c.content} print />, <CardBack key="back" card={c.content} print />]
              : c.kind === 'stamps'
                ? [<StampCard key="stamps" card={c.content} print />]
                : [<CardFace key="about" card={c} />]
          return faces.map((face) => (
            <div key={`${c.id}-${face.key}`} className="zz-print-card">
              {face}
            </div>
          ))
        })}
      </div>
    </section>
  )
}

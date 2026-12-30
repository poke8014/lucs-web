import { Back, Front, hasWordsOnBack } from './CardFaces'
import type { DeckCard } from './lib/deck'

/** Every card, for the printer only. A back that is written by hand is left out. */
export default function PrintDeck({ cards }: { cards: DeckCard[] }) {
  return (
    <section className="zz-print-only" aria-hidden="true">
      <div className="zz-print-grid">
        {cards.flatMap((card) => [
          <div key={card.id} className="zz-print-card">
            <Front card={card} />
          </div>,
          ...(hasWordsOnBack(card)
            ? [
                <div key={`${card.id}-back`} className="zz-print-card">
                  <Back card={card} />
                </div>,
              ]
            : []),
        ])}
      </div>
    </section>
  )
}

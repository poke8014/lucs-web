'use client'

import { useState, type ReactNode } from 'react'
import { Back, Front } from './CardFaces'
import type { DeckCard } from './lib/deck'
import { cx } from './ui'

/** A pile of cards with one on top: turn it over, or go on to the next. */
export default function CardStack({
  cards,
  start,
  edit,
  children,
}: {
  cards: DeckCard[]
  /** The card on top when the pile opens, by id. The first one, unless told otherwise. */
  start?: string
  /** The way in to change what the cards say, next to the buttons. */
  edit?: ReactNode
  /** What to do with them. */
  children: ReactNode
}) {
  const [at, setAt] = useState(() => Math.max(0, cards.findIndex((c) => c.id === start)))
  // Undefined until the first move, so the card stays still when the pile opens.
  const [back, setBack] = useState<boolean>()
  // A card can be gone after an edit in another tab.
  const i = at % cards.length
  const card = cards[i]
  return (
    <div>
      <div className="zz-stack">
        {/* Both sides are laid out, so the card keeps its size when it turns. */}
        <div
          role="group"
          aria-live="polite"
          aria-label={`Card ${i + 1} of ${cards.length}, ${back ? 'back' : 'front'}`}
          className="zz-card zz-sides"
        >
          <div key={`${card.id}-front`} className={cx(back ? 'invisible' : back === false && 'zz-deal')}>
            <Front card={card} />
          </div>
          <div key={`${card.id}-back`} className={back ? 'zz-deal' : 'invisible'}>
            <Back card={card} />
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button type="button" className="zz-btn zz-btn-small" onClick={() => setBack(!back)}>
          Turn it over
        </button>
        {cards.length > 1 && (
          <button
            type="button"
            className="zz-btn zz-btn-small"
            onClick={() => {
              setAt(i + 1)
              setBack(false)
            }}
          >
            Next card
          </button>
        )}
        {edit}
        {cards.length > 1 && (
          <span className="zz-hint ml-auto tabular-nums" aria-hidden="true">
            {i + 1} of {cards.length}
          </span>
        )}
      </div>
      <div className="mt-4 max-w-[30rem] text-pretty">{children}</div>
    </div>
  )
}

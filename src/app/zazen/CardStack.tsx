'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { cx } from './ui'

export interface TwoSides {
  id: string
  front: ReactNode
  back: ReactNode
}

/** A pile of cards with one on top: turn it over, or go on to the next. */
export default function CardStack({ cards, editHref, note }: { cards: TwoSides[]; editHref: string; note: string }) {
  const [at, setAt] = useState(0)
  // Undefined until the first move, so the card stays still when the pile opens.
  const [back, setBack] = useState<boolean>()
  // A card can be gone after an edit in another tab.
  const i = at % cards.length
  const { id, front, back: other } = cards[i]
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
          <div key={`${id}-front`} className={cx(back ? 'invisible' : back === false && 'zz-deal')}>
            {front}
          </div>
          <div key={`${id}-back`} className={back ? 'zz-deal' : 'invisible'}>
            {other}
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
        <Link href={editHref} className="zz-btn zz-btn-small zz-btn-quiet">
          Edit
        </Link>
        {cards.length > 1 && (
          <span className="zz-hint ml-auto tabular-nums" aria-hidden="true">
            {i + 1} of {cards.length}
          </span>
        )}
      </div>
      <p className="mt-5 max-w-[30rem] text-pretty">{note}</p>
    </div>
  )
}

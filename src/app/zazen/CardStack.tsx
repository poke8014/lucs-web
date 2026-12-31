'use client'

import { useState, type ReactNode } from 'react'
import { Back, Front } from './CardFaces'
import type { DeckCard } from './lib/deck'
import { cx } from './ui'

/** To the card before or after, at the side of the pile. */
function Arrow({ to, onClick }: { to: 'previous' | 'next'; onClick: () => void }) {
  return (
    <button type="button" className="zz-arrow" data-to={to} aria-label={to === 'next' ? 'Next card' : 'Previous card'} onClick={onClick}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d={to === 'next' ? 'M5.5 2.5l5.5 5.5-5.5 5.5' : 'M10.5 2.5L5 8l5.5 5.5'} fill="none" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    </button>
  )
}

interface Shown {
  card: DeckCard
  /** Undefined until the first turn, so the words stay still while the card itself moves. */
  back?: boolean
}

/** A pile of cards with one on top. A click turns it over, and the arrows go back and forth, around the pile. */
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
  const [back, setBack] = useState<Shown['back']>()
  // Undefined until the first move, so the card stays still when the pile opens.
  const [to, setTo] = useState<'previous' | 'next'>()
  // The card that was on top, on its way off the pile or back into it.
  const [leaving, setLeaving] = useState<Shown>()
  // A card can be gone after an edit in another tab.
  const i = at % cards.length
  const card = cards[i]
  const turn = () => setBack(!back)
  const move = (by: 1 | -1) => {
    setTo(by < 0 ? 'previous' : 'next')
    setLeaving({ card, back })
    setAt((i + by + cards.length) % cards.length)
    setBack(undefined)
  }
  const shown: Shown[] = leaving && leaving.card.id !== card.id ? [leaving, { card, back }] : [{ card, back }]
  return (
    <div>
      <div className="zz-stack">
        {cards.length > 1 && <Arrow to="previous" onClick={() => move(-1)} />}
        <div
          role="group"
          aria-live="polite"
          aria-label={`Card ${i + 1} of ${cards.length}, ${back ? 'back' : 'front'}`}
          className="zz-top"
          data-to={to}
        >
          {/* Both sides are laid out, so the card keeps its size when it turns.
              The click is a shortcut: the button under it does the same by keyboard. */}
          {shown.map(({ card: c, back: turned }) => {
            const gone = c.id !== card.id
            return (
              <div
                key={c.id}
                className="zz-card zz-sides"
                data-leaving={gone ? '' : undefined}
                inert={gone}
                aria-hidden={gone || undefined}
                onClick={gone ? undefined : turn}
                onAnimationEnd={gone ? (e) => e.target === e.currentTarget && setLeaving(undefined) : undefined}
              >
                <div className={cx(turned ? 'invisible' : turned === false && 'zz-deal')}>
                  <Front card={c} />
                </div>
                <div className={turned ? 'zz-deal' : 'invisible'}>
                  <Back card={c} />
                </div>
              </div>
            )
          })}
        </div>
        {cards.length > 1 && <Arrow to="next" onClick={() => move(1)} />}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button type="button" className="zz-btn zz-btn-small" onClick={turn}>
          Turn it over
        </button>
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

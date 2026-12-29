'use client'

import type { CardContent } from './lib/card'
import { STAMP_COUNT } from './lib/stamps'
import { cx } from './ui'

/** Ten spots to stamp, in one row so they fit under the plan. */
function StampRow() {
  return (
    <div className="zz-stamp-row" role="img" aria-label="Ten empty spots for stamps">
      {Array.from({ length: STAMP_COUNT }, (_, i) => (
        <span key={i}>{i + 1}</span>
      ))}
    </div>
  )
}

/** The front: everything for an ordinary day. */
export function CardFront({ card, print }: { card: CardContent; print?: boolean }) {
  // Several steps still have to fit a 3x5 card.
  const tight = print && card.steps.length > 1
  const small = cx('zz-hand leading-snug', print ? (tight ? 'text-[9pt]' : 'text-[11pt]') : 'text-lg')
  return (
    <div className={tight ? 'space-y-1' : 'space-y-3'}>
      {card.steps.map((s, i) => (
        <div key={i} className="break-words">
          <p className={cx('zz-hand leading-snug', print ? (tight ? 'text-[11pt]' : 'text-[14pt]') : 'text-[1.45rem]')}>
            {s.sentence}
          </p>
          <p className={small}>
            {s.often.charAt(0).toUpperCase() + s.often.slice(1)}.{s.rough && ` Rough day: ${s.rough}`}
          </p>
        </div>
      ))}
      {card.ifThen && <p className={cx(small, 'break-words')}>{card.ifThen}</p>}
      {card.firstTime && <p className={small}>First time: {card.firstTime}</p>}
      <StampRow />
    </div>
  )
}

/** The back: what it is for, and who will see it. */
export function CardBack({ card, print }: { card: CardContent; print?: boolean }) {
  // Up to nine named steps can earn a stamp.
  const tight = print && (card.stamps?.length ?? 0) > 120
  const line = cx('zz-hand leading-snug break-words', print ? (tight ? 'text-[9.5pt]' : 'text-[12pt]') : 'text-lg')
  return (
    <div className={print ? 'space-y-1.5' : 'space-y-3'}>
      <p className={cx('zz-hand leading-snug break-words', print ? 'text-[15pt]' : 'text-[1.45rem]')}>{card.goal}</p>
      {card.instead && <p className={line}>Instead: {card.instead}</p>}
      {card.why && <p className={line}>Why: {card.why}</p>}
      {card.by && <p className={line}>{card.by}</p>}
      {card.witness && <p className={line}>Showing it to: {card.witness}</p>}
      {card.stamps && <p className={line}>Stamps: {card.stamps}</p>}
      {card.celebration && <p className={line}>At ten: {card.celebration}</p>}
    </div>
  )
}

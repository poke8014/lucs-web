'use client'

import type { CardContent } from './lib/card'
import { cx } from './ui'

/** Several steps fill the front of a 3x5 card, so then the dots go on the back. */
function dotsOnBack(card: CardContent): boolean {
  return card.steps.length > 1
}

/** Empty room to draw in, one dot for each session. On paper it takes whatever the plan leaves. */
function DotSpace() {
  return (
    <div className="zz-dot-space">
      <span className="zz-hint">A dot each time</span>
    </div>
  )
}

/** The front of the daily card: everything for an ordinary day, and room for the dots. */
export function CardFront({ card, print }: { card: CardContent; print?: boolean }) {
  // Several steps still have to fit a 3x5 card.
  const tight = print && card.steps.length > 1
  const small = cx('zz-hand leading-snug', print ? (tight ? 'text-[9pt]' : 'text-[11pt]') : 'text-lg')
  return (
    <div className={cx('flex h-full flex-col', tight ? 'gap-1' : 'gap-3')}>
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
      {!dotsOnBack(card) && <DotSpace />}
    </div>
  )
}

/** The back: what it is for, and who will see it. */
export function CardBack({ card, print }: { card: CardContent; print?: boolean }) {
  const line = cx('zz-hand leading-snug break-words', print ? 'text-[12pt]' : 'text-lg')
  return (
    <div className={cx('flex h-full flex-col', print ? 'gap-1.5' : 'gap-3')}>
      <p className={cx('zz-hand leading-snug break-words', print ? 'text-[15pt]' : 'text-[1.45rem]')}>{card.goal}</p>
      {card.instead && <p className={line}>Instead: {card.instead}</p>}
      {card.why && <p className={line}>Why: {card.why}</p>}
      {card.by && <p className={line}>{card.by}</p>}
      {card.witness && <p className={line}>Showing it to: {card.witness}</p>}
      {dotsOnBack(card) && <DotSpace />}
    </div>
  )
}

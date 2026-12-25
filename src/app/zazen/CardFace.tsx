import type { DeckCard } from './lib/living'
import { STAMP_COUNT } from './lib/stamps'
import { cx } from './ui'

/** Ten spots in two rows. `filled` only decorates the sample on the intro. */
export function StampSpots({ filled = 0 }: { filled?: number }) {
  return (
    <div className="zz-stamps" aria-hidden="true">
      {Array.from({ length: STAMP_COUNT }, (_, i) => (
        <span key={i} data-filled={i < filled ? '' : undefined}>
          {i < filled ? '✓' : i + 1}
        </span>
      ))}
    </div>
  )
}

/** What is written on one index card, on screen or in print. */
export default function CardFace({ card, big }: { card: DeckCard; big?: boolean }) {
  // Ten steps still have to fit a 3x5 card.
  const long = card.lines.length > 6
  const line = big
    ? long
      ? 'text-lg'
      : 'text-[1.45rem]'
    : long
      ? 'text-[10pt]'
      : 'text-[13pt]'
  return (
    <>
      <p className={cx('zz-card-head font-bold', big && 'text-lg')}>{card.head}</p>
      {card.stamps && <StampSpots />}
      <ul className={long && !big ? '' : big && !long ? 'space-y-2' : 'space-y-1'}>
        {card.lines.map((text, i) => (
          <li key={i} className={cx('zz-hand leading-snug break-words', line)}>
            {text}
          </li>
        ))}
      </ul>
    </>
  )
}

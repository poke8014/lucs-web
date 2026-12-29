import { STAMP_COUNT } from './lib/stamps'
import { cx } from './ui'

/** Ten spots in two rows. `filled` only decorates the sample. */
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

/** A card with a heading and a few lines: values and proof, in plans that wrote them. */
export default function CardFace({ card, big }: { card: { head: string; lines: string[] }; big?: boolean }) {
  return (
    <>
      <p className={cx('zz-card-head font-bold', big && 'text-lg')}>{card.head}</p>
      <ul className={big ? 'space-y-2' : 'space-y-1'}>
        {card.lines.map((text, i) => (
          <li key={i} className={cx('zz-hand leading-snug break-words', big ? 'text-[1.45rem]' : 'text-[13pt]')}>
            {text}
          </li>
        ))}
      </ul>
    </>
  )
}

import type { StampCardContent } from './lib/card'
import { cx } from './ui'

/** The second card: a spot to stamp for each milestone, blank lines for the ones still to be named. */
export default function StampCard({ card, print }: { card: StampCardContent; print?: boolean }) {
  const many = card.spots.length > 5
  // Ten long milestones still have to fit a 3x5 card.
  const tight = print && many && card.spots.some((m) => m.length > 38)
  const line = cx('zz-hand break-words', print ? (tight ? 'text-[9pt] leading-tight' : 'text-[10.5pt] leading-snug') : 'text-lg leading-snug')
  return (
    <div className={cx('flex h-full flex-col', print ? (tight ? 'gap-1' : 'gap-1.5') : 'gap-4')}>
      <p className={cx('zz-hand leading-snug break-words', print ? (tight ? 'text-[11pt] !leading-tight' : 'text-[13pt]') : 'text-[1.45rem]')}>{card.goal}</p>
      <ol className="zz-milestones" data-many={many ? '' : undefined} data-print={print ? (tight ? 'tight' : '') : undefined}>
        {card.spots.map((text, i) => (
          <li key={i}>
            <span className="zz-spot" aria-hidden="true">
              {i + 1}
            </span>
            {text ? (
              <span className={cx('zz-hand min-w-0 break-words', print ? (tight ? 'text-[8pt] leading-[1.1]' : 'text-[9.5pt] leading-[1.15]') : 'text-lg leading-snug')}>
                {text}
              </span>
            ) : (
              <span className="zz-blank-line">
                <span className="sr-only">Still to be named</span>
              </span>
            )}
          </li>
        ))}
      </ol>
      {(card.witness || card.celebration) && (
        <div className={print ? 'mt-auto' : 'space-y-1'}>
          {card.witness && <p className={line}>Stamped by: {card.witness}</p>}
          {card.celebration && <p className={line}>When it is full: {card.celebration}</p>}
        </div>
      )}
    </div>
  )
}

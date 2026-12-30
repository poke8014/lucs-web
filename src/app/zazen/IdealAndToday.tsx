import { readBack, readToday } from './lib/ideal'
import type { WheelRating } from './lib/types'
import { joinNames } from './ui'

/** What someone wrote about one pillar, read back as the sentences they finished. */
export default function IdealAndToday({ pillar }: { pillar: Pick<WheelRating, 'ideal' | 'today'> | undefined }) {
  const ideal = joinNames(readBack(pillar))
  const today = readToday(pillar)
  return (
    <>
      {ideal && (
        <span className="block">
          {/* A line that speaks as "I" doesn't finish the sentence, so it gets a colon. */}
          My ideal self{/^I\b/.test(ideal) && ':'} <span className="zz-hand">{ideal}</span>
        </span>
      )}
      {today && (
        <span className="block">
          Today I <span className="zz-hand">{today}</span>
        </span>
      )}
    </>
  )
}

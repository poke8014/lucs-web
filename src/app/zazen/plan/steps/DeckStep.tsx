import DeckGuide from '../../DeckGuide'
import { buildDeck } from '../../lib/deck'
import { walkthroughGoal } from '../../lib/flow'
import { CardHead } from '../../ui'
import type { StepProps } from '../stepTypes'

/** The end of the first run, once: what the cards are for, and that there is nothing left to do. */
export function DeckStep({ plan }: StepProps) {
  return (
    <>
      <CardHead title="This is your deck." />
      <DeckGuide
        goal={walkthroughGoal(plan)?.title ?? ''}
        kinds={new Set(buildDeck(plan).map((c) => c.kind))}
        friends={plan.company === 'friends'}
      />
      <p className="mt-6">
        <span className="font-bold">You have what you need to start.</span> The other cards are on the next page, ready to
        copy. Take a photo of them too, because your browser may not keep this page.
      </p>
    </>
  )
}

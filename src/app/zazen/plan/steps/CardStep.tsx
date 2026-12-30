'use client'

import { cardFor } from '../../lib/card'
import { DotGuide } from '../../Dots'
import { CardBack, CardFront } from '../../OneCard'
import { CardHead } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

/** Where setting up a goal ends: the daily card, copied by hand. Friends go on to a second one, for stamps. */
export function CardStep({ goal, plan }: GoalStepProps) {
  const card = cardFor(goal)
  const friends = plan.company === 'friends'
  return (
    <>
      <div className="zz-screen-only">
        <CardHead title="Copy this onto an index card." />
        <div className="space-y-5">
          <section>
            <h2 className="zz-hint mb-1">Front</h2>
            <div className="zz-subcard">
              <CardFront card={card} />
            </div>
          </section>
          <section>
            <h2 className="zz-hint mb-1">Back</h2>
            <div className="zz-subcard">
              <CardBack card={card} />
            </div>
          </section>
        </div>

        <section className="mt-8 space-y-3">
          <h2 className="zz-label text-lg">Draw a dot after each time</h2>
          <DotGuide />
          <p>Take a photo of the card. Your browser may not keep this page.</p>
          {!friends && <p className="pt-1 font-bold">Done. You can close this page.</p>}
          <button type="button" className="zz-btn zz-btn-small" onClick={() => window.print()}>
            Print it instead
          </button>
        </section>
      </div>

      <div className="zz-print-only" aria-hidden="true">
        <div className="zz-print-grid">
          <div className="zz-print-card">
            <CardFront card={card} print />
          </div>
          <div className="zz-print-card">
            <CardBack card={card} print />
          </div>
        </div>
      </div>
    </>
  )
}

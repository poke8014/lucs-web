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
        <CardHead
          title="Copy this onto an index card."
          lede="Write it by hand and change any words that don't sound like you. Then read the first line out loud."
        />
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
          <h2 className="zz-label text-lg">Using it</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Draw a dot right after each time, as big as how far you got. Every size counts.
              <div className="py-2">
                <DotGuide />
              </div>
            </li>
            <li>Keep it where you will use it, or carry it with you. If you have a notebook for this, the dots can go there.</li>
            <li>Out of room, or the plan needs a redesign? Write a new card.</li>
            <li>Take a photo of the card. That is your backup, because some browsers clear what a site saved after a week without a visit.</li>
          </ul>
          {!friends && <p className="pt-1 font-bold">That is everything. You can close this page.</p>}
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

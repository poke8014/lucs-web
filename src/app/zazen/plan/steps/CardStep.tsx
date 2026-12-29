'use client'

import { cardFor } from '../../lib/card'
import { CardBack, CardFront } from '../../OneCard'
import { CardHead } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

/** Where setting up a goal ends: one index card, copied by hand. */
export function CardStep({ goal, plan }: GoalStepProps) {
  const card = cardFor(goal)
  const friends = plan.company === 'friends'
  return (
    <>
      <div className="zz-screen-only">
        <CardHead
          title="Copy this onto one index card."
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
              Stamp 1 is for writing this card. After that, each week you keep it earns one
              {goal.stampSteps?.some((s) => s.trim()) && ', and so does each step on the back'}. Rough-day
              versions count.
            </li>
            <li>
              {friends
                ? 'Stamp each other’s cards when you meet. Before you leave, pick the day.'
                : 'A stamp, a sticker or a star all work. A week without one costs nothing.'}
            </li>
            <li>At ten, celebrate.</li>
            <li>Take a photo of the card. That is your backup, because some browsers clear what a site saved after a week without a visit.</li>
          </ul>
          <p className="pt-1 font-bold">That is everything. You can close this page.</p>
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

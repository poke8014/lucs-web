'use client'

import { useState } from 'react'
import { EXAMPLES } from './lib/examples'
import type { ZazenPlan } from './lib/types'
import { LineField, StringList } from './ui'
import type { PlanUpdate } from './usePlan'

/** Questions about the person, not one goal. Only plans that answered them before 2026-12-28 still show them. */
export default function DeckQuestions({ plan, update }: { plan: ZazenPlan; update: PlanUpdate }) {
  const { deck } = plan
  const [startOpen] = useState(
    () => deck.values.length === 0 && deck.proof.length === 0 && !deck.mission?.trim(),
  )
  return (
    <details className="zz-card mt-8 [&:not([open])]:py-3" open={startOpen}>
      <summary className="zz-label cursor-pointer text-lg">Two more cards, about you</summary>
      <p className="zz-hint mt-1">
        These go with every goal. Clear them all to take the cards away.
      </p>
      <div className="mt-6 space-y-6">
        <div className="space-y-2">
          <p className="zz-label">What do you stand for?</p>
          <StringList
            enterAdds
            label="Value"
            items={deck.values}
            max={6}
            placeholder={EXAMPLES.value}
            onChange={(values) => update((p) => ({ ...p, deck: { ...p.deck, values } }))}
          />
        </div>
        <LineField
          label="Your mission, in a line (optional)"
          value={deck.mission}
          placeholder={EXAMPLES.mission}
          onChange={(mission) => update((p) => ({ ...p, deck: { ...p.deck, mission } }))}
        />
        <div className="space-y-2">
          <p className="zz-label">What did you once doubt you could do, and did?</p>
          <p className="zz-hint">When a goal feels impossible, these are the evidence that it isn&rsquo;t.</p>
          <StringList
            enterAdds
            label="Something you did"
            items={deck.proof}
            max={8}
            placeholder={EXAMPLES.proof}
            onChange={(proof) => update((p) => ({ ...p, deck: { ...p.deck, proof } }))}
          />
        </div>
      </div>
    </details>
  )
}

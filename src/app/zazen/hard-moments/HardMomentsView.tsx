'use client'

import { useState } from 'react'
import { EXAMPLES } from '../lib/examples'
import { ANSWER_LENGTH, MAX_OWN_MOMENTS, MOMENTS, THOUGHT_LENGTH, toggleMoment } from '../lib/moments'
import type { OwnMoment, ZazenPlan } from '../lib/types'
import LookPage from '../LookPage'
import { CardHead, LineField } from '../ui'
import type { PlanUpdate } from '../usePlan'

const BLANK: OwnMoment = { thought: '', answer: '' }

/** A thought in their own words, and what they would tell a friend who had it. */
function OwnMoments({ plan, update }: { plan: ZazenPlan; update: PlanUpdate }) {
  const own = plan.deck.ownMoments ?? []
  const [adding, setAdding] = useState(false)
  const rows = adding ? [...own, BLANK] : own
  const write = (ownMoments: OwnMoment[]) => update((p) => ({ ...p, deck: { ...p.deck, ownMoments } }))
  const set = (at: number, patch: Partial<OwnMoment>) => {
    // The first letter turns the blank pair into a real one.
    if (at === own.length) setAdding(false)
    write(rows.map((m, i) => (i === at ? { ...m, ...patch } : m)))
  }
  return (
    <div className="space-y-4">
      {rows.map((m, i) => (
        <div key={i} role="group" aria-label={`My own card ${i + 1}`} className="zz-subcard space-y-4">
          <LineField
            autoFocus={adding && i === own.length}
            label="My own thought"
            value={m.thought}
            placeholder={EXAMPLES.thought}
            maxLength={THOUGHT_LENGTH}
            enterKeyHint="enter"
            onChange={(thought) => set(i, { thought })}
          />
          <LineField
            label="What would you tell a friend who thought this?"
            value={m.answer}
            placeholder={EXAMPLES.toAFriend}
            maxLength={ANSWER_LENGTH}
            enterKeyHint="enter"
            onChange={(answer) => set(i, { answer })}
          />
          <button
            type="button"
            className="zz-link"
            aria-label={`Remove my own card ${i + 1}`}
            onClick={() => (i < own.length ? write(own.filter((_, j) => j !== i)) : setAdding(false))}
          >
            Remove
          </button>
        </div>
      ))}
      {rows.length < MAX_OWN_MOMENTS && !adding && (
        <button type="button" className="zz-btn zz-btn-small" onClick={() => setAdding(true)}>
          Add your own
        </button>
      )}
    </div>
  )
}

/** Pick the thoughts you know. Each turns over to another way to look at it, like the flash card it becomes. */
export default function HardMomentsView() {
  return (
    <LookPage next={() => ({ href: '/zazen/plan?step=summary&open=moments', label: 'See your cards' })}>
      {(plan, update) => (
        <>
          <CardHead title="Which thoughts stop you?" />
          <div role="group" aria-label="Which thoughts stop you?" className="mb-6 space-y-2">
            {MOMENTS.map((m) => {
              const picked = !!plan.deck.moments?.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  className="zz-chip w-full"
                  aria-pressed={picked}
                  onClick={() => update((p) => ({ ...p, deck: toggleMoment(p.deck, m.id) }))}
                >
                  <span>
                    <span className="block">{m.thought}</span>
                    {picked && <span className="zz-deal mt-1 block pb-1 font-normal text-[var(--zz-graphite)]">{m.answer}</span>}
                  </span>
                </button>
              )
            })}
          </div>
          <OwnMoments plan={plan} update={update} />
        </>
      )}
    </LookPage>
  )
}

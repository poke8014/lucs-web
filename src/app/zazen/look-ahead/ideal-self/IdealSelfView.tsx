'use client'

import { AREA_EXAMPLES, OWN_AREA_EXAMPLE } from '../../lib/examples'
import { hasIdeal, idealLines } from '../../lib/ideal'
import { hasPillars, pillarsOf, updatePillar } from '../../lib/pillars'
import LookPage from '../../LookPage'
import { CardHead } from '../../ui'
import IdealCards from './IdealCards'

/**
 * The dream, before anything about today: what someone's ideal self has and does
 * in each pillar, written as if it is already true. Every answer is written on an
 * index card of its own and goes in the deck just as it stands (lib/ideal.ts).
 * The gap to today becomes goals (LookAheadView).
 */
export default function IdealSelfView() {
  return (
    <LookPage
      next={(plan) =>
        hasPillars(plan)
          ? { href: '/zazen/look-ahead/life-check', label: 'Where are you today?' }
          : { href: '/zazen/look-ahead/pillars', label: 'Choose your pillars' }
      }
      cards={(plan) => hasIdeal(plan) && 'ideal'}
    >
      {(plan, update) => {
        if (!hasPillars(plan)) {
          return <CardHead title="Choose your pillars first." />
        }
        const pillars = pillarsOf(plan)
        // One example at a time, where the next answer goes: a column of them reads as a filled-in list.
        const nextBlank = pillars.findIndex((r) => r.area.trim() && idealLines(r).length === 0)
        /** What they are proudest of, from the look back: a hint of what should stay the same. */
        const keep = plan.lookBack?.proud?.trim()

        return (
          <>
            <CardHead
              title={
                <>
                  Dream big. <span className="block">Who is your ideal self?</span>
                </>
              }
            />
            {keep && (
              <p className="zz-note mb-7">
                Worth keeping from {plan.year - 1}: <span className="zz-hand text-lg">{keep}</span>
              </p>
            )}
            <ul className="space-y-8">
              {pillars.map((r, i) =>
                r.area.trim() ? (
                  <li key={i}>
                    <h2 className="zz-label mb-2 text-lg">{r.area}</h2>
                    <IdealCards
                      pillar={r.area}
                      lines={r.ideal ?? []}
                      placeholder={i === nextBlank ? (AREA_EXAMPLES[r.area] ?? OWN_AREA_EXAMPLE).ideal : undefined}
                      onChange={(ideal) => update((p) => updatePillar(p, i, { ideal }, new Date().toISOString()))}
                    />
                  </li>
                ) : null,
              )}
            </ul>
          </>
        )
      }}
    </LookPage>
  )
}

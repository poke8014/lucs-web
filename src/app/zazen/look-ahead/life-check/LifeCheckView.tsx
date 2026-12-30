'use client'

import Link from 'next/link'
import IdealAndToday from '../../IdealAndToday'
import { AREA_EXAMPLES, OWN_AREA_EXAMPLE } from '../../lib/examples'
import { hasIdeal } from '../../lib/ideal'
import { hasPillars, pillarsOf, updatePillar } from '../../lib/pillars'
import { lowestAreas } from '../../lib/rules'
import type { WheelRating } from '../../lib/types'
import LookPage from '../../LookPage'
import { CardHead, joinNames, LineField, NumberPad } from '../../ui'
import WheelChart from '../../WheelChart'

/**
 * Today, held next to the ideal self: a line and a gut-feel score for each
 * pillar. The look ahead names the ones furthest from the ideal when it asks
 * what to bring closer.
 */
export default function LifeCheckView() {
  return (
    <LookPage
      next={(plan) =>
        hasPillars(plan)
          ? { href: '/zazen/look-ahead', label: `Look ahead to ${plan.year}` }
          : { href: '/zazen/look-ahead/pillars', label: 'Choose your pillars' }
      }
    >
      {(plan, update) => {
        if (!hasPillars(plan)) {
          return <CardHead title="Choose your pillars first." />
        }
        const pillars = pillarsOf(plan)
        const named = pillars.filter((r) => r.area.trim())
        const low = lowestAreas(plan.wheel[0])
        const nextBlank = pillars.findIndex((r) => r.area.trim() && !r.today?.trim())
        const set = (at: number, patch: Partial<WheelRating>) =>
          update((p) => updatePillar(p, at, patch, new Date().toISOString()))

        return (
          <>
            <CardHead title="How close are you today, from 1 to 10?" />
            <div className="grid gap-8 md:grid-cols-[1fr_15rem] md:items-start">
              <div className="space-y-6">
                {!hasIdeal(plan) && (
                  <Link href="/zazen/look-ahead/ideal-self" className="zz-link">
                    Start with your ideal self
                  </Link>
                )}
                <ul className="space-y-9">
                  {pillars.map((r, i) =>
                    r.area.trim() ? (
                      <li key={i}>
                        <div role="group" aria-label={r.area} className="space-y-3">
                          <div>
                            <h2 className="zz-label text-lg">{r.area}</h2>
                            <IdealAndToday pillar={{ ideal: r.ideal }} />
                          </div>
                          <LineField
                            label="Today I"
                            value={r.today}
                            placeholder={i === nextBlank ? (AREA_EXAMPLES[r.area] ?? OWN_AREA_EXAMPLE).today : undefined}
                            maxLength={200}
                            enterKeyHint="enter"
                            autoCapitalize="none"
                            onChange={(today) => set(i, { today })}
                          />
                          <NumberPad
                            from={1}
                            to={10}
                            label={`How close: ${r.area}`}
                            value={r.score || undefined}
                            onChange={(score) => set(i, { score })}
                          />
                        </div>
                      </li>
                    ) : null,
                  )}
                </ul>
                <Link href="/zazen/look-ahead/pillars" className="zz-link">
                  Change your pillars
                </Link>
              </div>
              <div className="space-y-4 md:sticky md:top-6">
                <WheelChart ratings={named} />
                {named.length >= 3 && <p className="text-center font-bold">The edge is your ideal self.</p>}
                {low.length > 0 && <p className="zz-note">Furthest from it: {joinNames(low)}</p>}
              </div>
            </div>
          </>
        )
      }}
    </LookPage>
  )
}

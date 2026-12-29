'use client'

import Link from 'next/link'
import { hasPillars, pillarsOf, setPillars } from '../../lib/pillars'
import { lowestAreas } from '../../lib/rules'
import LookPage from '../../LookPage'
import { CardHead, joinNames, NumberPad } from '../../ui'
import WheelChart from '../../WheelChart'

/** A gut-feel score for each pillar. The look ahead brings up the lowest when it asks where the energy should go. */
export default function LifeCheckView() {
  return (
    <LookPage
      closed="The life check opens once your first goal has a plan."
      next={(plan) =>
        hasPillars(plan)
          ? { href: '/zazen/look-ahead', label: `Look ahead to ${plan.year}` }
          : { href: '/zazen/look-ahead/pillars', label: 'Choose your pillars' }
      }
    >
      {(plan, update) => {
        if (!hasPillars(plan)) {
          return (
            <CardHead
              title="Choose your pillars first."
              lede="The life check scores the parts of life that matter to you, so it needs to know which ones those are."
            />
          )
        }
        const pillars = pillarsOf(plan)
        const named = pillars.filter((r) => r.area.trim())
        const low = lowestAreas(plan.wheel[0])
        const score = (at: number, to: number) =>
          update((p) =>
            setPillars(
              p,
              pillarsOf(p).map((r, i) => (i === at ? { ...r, score: to } : r)),
              new Date().toISOString(),
            ),
          )

        return (
          <>
            <CardHead
              title="How is each pillar doing?"
              lede="Score them from 1 to 10 on gut feel. The first number that comes to mind is usually the honest one. Skip any you aren't sure about."
            />
            <div className="grid gap-8 md:grid-cols-[1fr_15rem] md:items-start">
              <div className="space-y-5">
                <ul className="space-y-5">
                  {pillars.map((r, i) =>
                    r.area.trim() ? (
                      <li key={i} className="space-y-2">
                        <p className="zz-label">{r.area}</p>
                        <NumberPad
                          from={1}
                          to={10}
                          label={`Score for ${r.area}`}
                          value={r.score || undefined}
                          onChange={(n) => score(i, n)}
                        />
                      </li>
                    ) : null,
                  )}
                </ul>
                <Link
                  href="/zazen/look-ahead/pillars"
                  className="zz-hint inline-block underline underline-offset-[3px]"
                >
                  Change your pillars
                </Link>
              </div>
              <div className="space-y-4 md:sticky md:top-6">
                <WheelChart ratings={named} />
                <p className="zz-note">
                  {low.length > 0
                    ? `Lowest right now: ${joinNames(low)}. That isn't a to-do list. On the next page you choose what gets more of your energy.`
                    : 'A lopsided shape is normal. It only shows where things stand today.'}
                </p>
              </div>
            </div>
          </>
        )
      }}
    </LookPage>
  )
}

'use client'

import { AREA_EXAMPLES, OWN_AREA_EXAMPLE } from '../../lib/examples'
import { hasIdeal, IDEAL_LENGTH, idealLines, MAX_IDEALS } from '../../lib/ideal'
import { hasPillars, pillarsOf, updatePillar } from '../../lib/pillars'
import LookPage from '../../LookPage'
import { CardHead, StringList } from '../../ui'

/**
 * The dream, before anything about today: what someone's ideal self has and does
 * in each pillar, written as if it is already true. Every line becomes a card
 * just as it stands (lib/ideal.ts), and the gap to today becomes goals
 * (LookAheadView).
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
            <ul className="space-y-6">
              {pillars.map((r, i) =>
                r.area.trim() ? (
                  <li key={i}>
                    <StringList
                      head={
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
                          <h2 className="zz-label text-lg">{r.area}</h2>
                          <span className="text-[var(--zz-muted)]" aria-hidden="true">
                            I&rsquo;m someone who
                          </span>
                        </div>
                      }
                      enterAdds
                      autoCapitalize="none"
                      items={r.ideal ?? []}
                      label={`${r.area}: I'm someone who`}
                      placeholder={i === nextBlank ? (AREA_EXAMPLES[r.area] ?? OWN_AREA_EXAMPLE).ideal : undefined}
                      max={MAX_IDEALS}
                      maxLength={IDEAL_LENGTH}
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

'use client'

import Link from 'next/link'
import { useRef, type ReactNode } from 'react'
import { areaChoices, goalIdeas, IDEA_LENGTH, toggleArea } from '../lib/ahead'
import { AREA_EXAMPLES, OWN_AREA_EXAMPLE } from '../lib/examples'
import { pillarFor } from '../lib/ideal'
import { hasPillars } from '../lib/pillars'
import { FOCUS_AREA_LIMIT, lowestAreas } from '../lib/rules'
import type { AreaWish, LookAhead } from '../lib/types'
import IdealAndToday from '../IdealAndToday'
import LookPage from '../LookPage'
import { CardHead, joinNames, LineField } from '../ui'

/** What the look back said, as the hint of the question that picks it up again. Nothing said, no hint. */
function echo(...lines: [label: string, answer: string | undefined][]): ReactNode {
  const written = lines.filter(([, answer]) => answer?.trim())
  if (written.length === 0) return undefined
  return written.map(([label, answer]) => (
    <span key={label} className="block">
      {label}: <span className="zz-hand text-base">{answer}</span>
    </span>
  ))
}

/**
 * The year ahead, in five optional questions. The first works backwards from the
 * ideal self to what has to happen this year. Where each answer goes: lib/ahead.ts.
 */
export default function LookAheadView() {
  // Letting go of an area by accident shouldn't cost what was written under it.
  const letGo = useRef<Record<string, string>>({})

  return (
    <LookPage
      next={(plan) => ({
        href: '/zazen/plan?step=goals&more=1',
        label: goalIdeas(plan).length > 0 ? 'Pick goals from your answers' : 'List your other goals',
      })}
    >
      {(plan, update) => {
        const { year, lookBack: back, lookAhead: ahead } = plan
        const last = year - 1
        const set = (patch: Partial<LookAhead>) =>
          update((p) => ({ ...p, lookAhead: { ...p.lookAhead, ...patch } }))
        const field = (key: Exclude<keyof LookAhead, 'areas' | 'proud'>) => ({
          value: ahead?.[key],
          enterKeyHint: 'enter' as const,
          onChange: (v: string) => set({ [key]: v }),
        })

        const chosen = ahead?.areas ?? []
        const full = chosen.length >= FOCUS_AREA_LIMIT
        const own = hasPillars(plan)
        const low = lowestAreas(plan.wheel[0])
        const toggle = ({ area, wish }: AreaWish) => {
          if (wish) letGo.current[area] = wish
          set({ areas: toggleArea(chosen, area, letGo.current[area]) })
        }

        return (
          <>
            <CardHead title={`Look ahead to ${year}`} />
            <div className="space-y-6">
              <div className="space-y-3">
                <div role="group" aria-labelledby="areas-q" aria-describedby="areas-hint" className="space-y-2">
                  <p id="areas-q" className="zz-label">
                    Which {own ? 'pillars' : 'parts of your life'} do you want to bring closer to your ideal self in{' '}
                    {year}?
                  </p>
                  <p id="areas-hint" className="zz-hint">
                    Up to three.{low.length > 0 && ` Furthest today: ${joinNames(low)}.`}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {areaChoices(plan).map((area) => {
                      const picked = chosen.find((a) => a.area === area)
                      return (
                        <button
                          key={area}
                          type="button"
                          className="zz-chip"
                          aria-pressed={!!picked}
                          disabled={full && !picked}
                          onClick={() => toggle(picked ?? { area, wish: '' })}
                        >
                          {area}
                        </button>
                      )
                    })}
                  </div>
                  <p className="zz-hint flex flex-wrap gap-x-4">
                    <Link href="/zazen/look-ahead/pillars" className="underline underline-offset-[3px]">
                      {own ? 'Change your pillars' : 'Read about the parts of a life first'}
                    </Link>
                    {own && (
                      <>
                        <Link href="/zazen/look-ahead/ideal-self" className="underline underline-offset-[3px]">
                          Your ideal self
                        </Link>
                        <Link href="/zazen/look-ahead/life-check" className="underline underline-offset-[3px]">
                          Your life today
                        </Link>
                      </>
                    )}
                  </p>
                </div>
                {chosen.length > 0 && (
                  <div role="group" aria-labelledby="wishes-q" className="space-y-5 pt-3">
                    <p id="wishes-q" className="zz-label">
                      What has to happen in {year} to get you closer?
                    </p>
                    {chosen.map((a) => (
                      <LineField
                        key={a.area}
                        label={a.area}
                        hint={<IdealAndToday pillar={pillarFor(plan, a.area)} />}
                        value={a.wish}
                        placeholder={(AREA_EXAMPLES[a.area] ?? OWN_AREA_EXAMPLE).next}
                        maxLength={IDEA_LENGTH}
                        enterKeyHint="enter"
                        onChange={(wish) =>
                          set({ areas: chosen.map((x) => (x.area === a.area ? { ...x, wish } : x)) })
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              <LineField
                label="What have you been putting off?"
                placeholder="Learning to swim"
                maxLength={IDEA_LENGTH}
                {...field('putOff')}
              />
              <LineField
                label="What will you say no to, to make room?"
                hint={echo([`Staying behind in ${last}`, back?.leaving])}
                placeholder="Working on Sundays"
                {...field('sayNo')}
              />
              <LineField
                label="What could knock the year off course, and what will you do then?"
                hint={echo([`Hardest in ${last}`, back?.hard], ['What you learned', back?.learned])}
                placeholder="Work gets loud in spring. I keep Saturday mornings for myself."
                multiline
                {...field('obstacle')}
              />
              <LineField
                label={`If ${year} were a movie, what would you want it to be called?`}
                hint={echo([`${last} was`, back?.movie])}
                placeholder="The Year of Slow Mornings"
                maxLength={80}
                {...field('movie')}
              />
            </div>
          </>
        )
      }}
    </LookPage>
  )
}

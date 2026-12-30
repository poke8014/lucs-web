'use client'

import Link from 'next/link'
import { useRef } from 'react'
import {
  hasPillars,
  isOwn,
  LIFE_AREAS,
  MAX_PILLARS,
  pillarsOf,
  setPillars,
  togglePillar,
  writeOwn,
} from '../../lib/pillars'
import type { WheelRating } from '../../lib/types'
import LookPage from '../../LookPage'
import { CardHead, StringList } from '../../ui'

/** Two other lists, to show that nobody has the official one. */
const OTHER_LISTS = {
  wheel: 'https://minimalism.co/articles/wheel-of-life',
  survey: 'https://novopsych.com/assessments/well-being/personal-wellbeing-index-adult-5-pwi-a/',
}

/** A short read about the parts of a life, then choosing the ones that are yours. The look ahead starts here. */
export default function PillarsView() {
  // Letting go of a pillar by accident shouldn't cost what was written about it.
  const letGo = useRef<Record<string, WheelRating>>({})

  return (
    <LookPage
      next={(plan) =>
        hasPillars(plan)
          ? { href: '/zazen/look-ahead/ideal-self', label: 'Meet your ideal self' }
          : { href: '/zazen/look-ahead', label: 'Go on without choosing' }
      }
    >
      {(plan, update) => {
        const ratings = pillarsOf(plan)
        const own = ratings.filter(isOwn)
        const listed = ratings.length - own.length
        const full = ratings.length >= MAX_PILLARS
        const write = (change: (now: WheelRating[]) => WheelRating[]) =>
          update((p) => setPillars(p, change(pillarsOf(p)), new Date().toISOString()))
        const toggle = (name: string) => {
          const before = ratings.find((r) => !isOwn(r) && r.area === name)
          if (before) letGo.current[name] = before
          write((now) => togglePillar(now, name, letGo.current[name]))
        }

        return (
          <>
            <CardHead title="What is your life made of?" />
            <div className="max-w-[40rem] space-y-8 leading-relaxed text-pretty">
              <p>
                It is easy to plan a whole year around one part of life, usually the loudest one, and forget
                that the others are there. So before you decide what you want, take a slow look at all of it.
                You don&rsquo;t have to answer the questions. Just notice which ones make you stop.
              </p>

              <dl className="space-y-5">
                {LIFE_AREAS.map((a) => (
                  <div key={a.name} className="gap-x-6 sm:grid sm:grid-cols-[9.5rem_1fr]">
                    <dt className="text-lg font-bold leading-snug">{a.name}</dt>
                    <dd>
                      {a.about} <span className="zz-hand block text-lg leading-snug">{a.ask}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <section className="space-y-3">
                <h2 className="zz-label text-lg">Nobody has the official list</h2>
                <p>
                  Life coaches often draw{' '}
                  <a href={OTHER_LISTS.wheel} className="font-bold underline underline-offset-[3px]">
                    a wheel with seven parts
                  </a>
                  , and some people swap in their own, like their schedule or their screens. Researchers who
                  study wellbeing have{' '}
                  <a href={OTHER_LISTS.survey} className="font-bold underline underline-offset-[3px]">
                    a survey with seven of its own
                  </a>
                  , and two of those are feeling safe and feeling secure about the future. Yours can look
                  different again.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="zz-label text-lg">Whose idea is it?</h2>
                <p>
                  Some of what we want was handed to us, by family, by work, by a feed. Put that down for a
                  minute. Leave out what pays, what looks good and what people would say. What is left is
                  yours, and it is allowed to be big. Nobody sees your answers. They stay in this browser.
                </p>
              </section>

              <section className="space-y-6 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
                <div role="group" aria-labelledby="pillars-h" aria-describedby="pillars-hint" className="space-y-3">
                  <h2 id="pillars-h" className="zz-title">
                    Which ones hold yours up?
                  </h2>
                  <p id="pillars-hint" className="zz-hint">
                    These are your pillars. Choose up to {MAX_PILLARS}.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {LIFE_AREAS.map(({ name }) => {
                      const chosen = ratings.some((r) => !isOwn(r) && r.area === name)
                      return (
                        <button
                          key={name}
                          type="button"
                          className="zz-chip"
                          aria-pressed={chosen}
                          disabled={full && !chosen}
                          onClick={() => toggle(name)}
                        >
                          {name}
                        </button>
                      )
                    })}
                  </div>
                </div>
                {full && own.length === 0 ? (
                  <p className="zz-hint">
                    That is {ratings.length}. Let {ratings.length > MAX_PILLARS ? 'some' : 'one'} go to make room for
                    one of your own.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="zz-label">Is something missing, or would you call it something else?</p>
                    <StringList
                      items={own.map((r) => r.area)}
                      label="A pillar in your own words"
                      placeholder="Making things"
                      addLabel="Add another"
                      max={MAX_PILLARS - listed}
                      maxLength={40}
                      enterAdds
                      onChange={(names) => write((now) => writeOwn(now, names))}
                    />
                  </div>
                )}
              </section>

              {hasPillars(plan) && (
                <p className="zz-hint">
                  Next, your ideal self in each of them. If you would rather not,{' '}
                  <Link href="/zazen/look-ahead" className="underline underline-offset-[3px]">
                    go straight to the questions
                  </Link>
                  .
                </p>
              )}
            </div>
          </>
        )
      }}
    </LookPage>
  )
}

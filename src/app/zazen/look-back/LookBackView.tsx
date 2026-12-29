'use client'

import Link from 'next/link'
import { walkthroughDone } from '../lib/flow'
import type { LookBack } from '../lib/types'
import LivingNav from '../LivingNav'
import { CardHead, LineField, LoadingCard } from '../ui'
import { usePlan } from '../usePlan'

/** The year behind, in five optional questions. Opens once the first goal is set up. */
export default function LookBackView() {
  const { ready, plan, update } = usePlan()

  if (!ready || !plan) {
    return (
      <main className="mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8">
        <LoadingCard />
      </main>
    )
  }

  const year = plan.year - 1
  const field = (key: keyof LookBack) => ({
    value: plan.lookBack?.[key],
    maxLength: 600,
    enterKeyHint: 'enter' as const,
    onChange: (v: string) => update((p) => ({ ...p, lookBack: { ...p.lookBack, [key]: v } })),
  })

  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <LivingNav plan={plan} />
      <div className="zz-card">
        {!walkthroughDone(plan) ? (
          <>
            <CardHead
              title="One goal first."
              lede="Looking back opens once your first goal has a plan."
            />
            <Link href="/zazen/plan" className="zz-btn zz-btn-primary">
              Go to your goal
            </Link>
          </>
        ) : (
          <>
            <CardHead
              title={`Look back at ${year}`}
              lede="Scroll through your calendar and camera roll first, month by month. More happened than you remember. Then answer whichever of these you like."
            />
            <div className="space-y-6">
              <LineField
                label="What are you proudest of, and who helped?"
                placeholder="Finishing my certificate. Sam quizzed me every Sunday."
                multiline
                {...field('proud')}
              />
              <LineField
                label="What was the hardest part, and what got you through it?"
                placeholder="The move. Asking for help sooner than I usually do."
                multiline
                {...field('hard')}
              />
              <LineField
                label="What did you learn about yourself?"
                placeholder="I do better with a plan I can finish before breakfast"
                multiline
                {...field('learned')}
              />
              <LineField
                label={`What are you leaving behind in ${year}?`}
                placeholder="Saying yes when I mean maybe"
                multiline
                {...field('leaving')}
              />
              <LineField
                label={`If ${year} were a movie, what would it be called?`}
                hint="A good one to tell a friend."
                placeholder="The Year of Cardboard Boxes"
                {...field('movie')}
              />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/zazen/plan?step=summary" className="zz-btn zz-btn-primary">
                Back to your plan
              </Link>
              <span className="zz-hint">Saved in this browser. Nothing here is shared.</span>
            </div>
          </>
        )}
      </div>
    </main>
  )
}

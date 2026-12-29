'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { walkthroughDone } from './lib/flow'
import type { ZazenPlan } from './lib/types'
import LivingNav from './LivingNav'
import StepLink from './StepLink'
import { CardHead, LoadingCard } from './ui'
import { usePlan, type PlanUpdate } from './usePlan'

/**
 * The shell of the pages about a whole year: the one behind, and the ones that
 * look ahead. All open once the first goal is set up, and all lead on somewhere.
 */
export default function LookPage({
  closed,
  next,
  children,
}: {
  /** What to say while the first goal is still being set up. */
  closed: string
  next: (plan: ZazenPlan) => { href: string; label: string }
  children: (plan: ZazenPlan, update: PlanUpdate) => ReactNode
}) {
  const { ready, plan, update } = usePlan()

  if (!ready || !plan) {
    return (
      <main className="mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8">
        <LoadingCard />
      </main>
    )
  }

  const onward = next(plan)
  const Onward = onward.href.startsWith('/zazen/plan?') ? StepLink : Link
  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <LivingNav plan={plan} />
      <div className="zz-card">
        {!walkthroughDone(plan) ? (
          <>
            <CardHead title="One goal first." lede={closed} />
            <Link href="/zazen/plan" className="zz-btn zz-btn-primary">
              Go to your goal
            </Link>
          </>
        ) : (
          <>
            {children(plan, update)}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Onward href={onward.href} className="zz-btn zz-btn-primary">
                {onward.label}
              </Onward>
              <Link href="/zazen/plan?step=summary" className="zz-btn">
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

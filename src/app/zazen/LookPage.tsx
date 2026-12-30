'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { walkthroughDone } from './lib/flow'
import type { ZazenPlan } from './lib/types'
import PageTop from './PageTop'
import StepLink from './StepLink'
import { CardHead, LoadingCard } from './ui'
import { usePlan, type PlanUpdate } from './usePlan'

const PLAN_PAGE = '/zazen/plan?step=summary'

/**
 * The shell of the pages about more than one goal: the year behind, the ones
 * that look ahead, and the cards for hard moments. All open once the first goal
 * is set up, and all lead on somewhere.
 */
export default function LookPage({
  next,
  cards,
  children,
}: {
  next: (plan: ZazenPlan) => { href: string; label: string }
  /** The pile this page adds to, once there is a card in it. The way back leads there. */
  cards?: (plan: ZazenPlan) => 'ideal' | false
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
  const pile = cards?.(plan)
  const Onward = onward.href.startsWith('/zazen/plan?') ? StepLink : Link
  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <PageTop plan={plan} />
      <div className="zz-card">
        {!walkthroughDone(plan) ? (
          <>
            <CardHead title="One goal first." />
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
              {!onward.href.startsWith(PLAN_PAGE) && (
                <StepLink href={pile ? `${PLAN_PAGE}&open=${pile}` : PLAN_PAGE} className="zz-btn">
                  {pile ? 'See your cards' : 'Back to your deck'}
                </StepLink>
              )}
              <span className="zz-hint">Saved in this browser</span>
            </div>
          </>
        )}
      </div>
    </main>
  )
}

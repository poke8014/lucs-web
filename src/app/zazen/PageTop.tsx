'use client'

import Link from 'next/link'
import { walkthroughDone } from './lib/flow'
import type { ZazenPlan } from './lib/types'
import StepLink from './StepLink'

/** The top of the pages around the plan: the name, and the way back once there is a plan. */
export default function PageTop({ plan }: { plan?: ZazenPlan | null }) {
  return (
    <header className="zz-screen-only mb-6 flex items-baseline justify-between gap-4">
      <Link href="/zazen" className="text-lg font-bold no-underline">
        Zazen
      </Link>
      {plan && walkthroughDone(plan) && (
        <StepLink href="/zazen/plan?step=summary" className="zz-link">
          Back to your plan
        </StepLink>
      )}
    </header>
  )
}

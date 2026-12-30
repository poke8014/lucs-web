'use client'

import Link from 'next/link'
import { walkthroughDone } from './lib/flow'
import type { ZazenPlan } from './lib/types'
import StepLink from './StepLink'
import { usePlan } from './usePlan'

/** The pages that are only for reading, and the backup. */
const GUIDE = [
  { id: 'deck', href: '/zazen/deck', label: 'How it works' },
  { id: 'dots', href: '/zazen/notebook', label: 'Dots' },
  { id: 'zazen', href: '/zazen/about', label: 'Zazen' },
  { id: 'backup', href: '/zazen/backup', label: 'Backup' },
] as const

export type GuidePage = (typeof GUIDE)[number]['id']

/**
 * The top of every page around the deck. Two tabs, the cards and the reading,
 * once there is a first goal. Before that there is only the name (one step at a
 * time: planning/zazen/CONTEXT.md).
 */
export default function PageTop({
  plan,
  tab,
  guide,
}: {
  plan?: ZazenPlan | null
  tab?: 'deck'
  /** On a page of the Guide tab: which one. */
  guide?: GuidePage
}) {
  return (
    <header className="zz-screen-only mb-6">
      {/* As tall as the tabs, which wait for the plan to load. */}
      <div className="flex min-h-[2.4rem] items-baseline justify-between gap-4">
        <Link href="/zazen" className="text-lg font-bold no-underline">
          Zazen
        </Link>
        {plan && walkthroughDone(plan) && (
          <nav aria-label="Zazen" className="flex gap-5">
            <StepLink href="/zazen/plan?step=summary" className="zz-tab" current={tab === 'deck' ? 'page' : undefined}>
              Your deck
            </StepLink>
            <Link href={GUIDE[0].href} className="zz-tab" aria-current={guide ? 'true' : undefined}>
              Guide
            </Link>
          </nav>
        )}
      </div>
      {guide && (
        <nav aria-label="Guide" className="mt-3 flex flex-wrap gap-x-5">
          {GUIDE.map((g) => (
            <Link key={g.id} href={g.href} className="zz-link" aria-current={g.id === guide ? 'page' : undefined}>
              {g.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}

/** The same, for a page that doesn't read the plan itself. */
export function GuideTop({ page }: { page: GuidePage }) {
  const { plan } = usePlan()
  return <PageTop plan={plan} guide={page} />
}

'use client'

import Link from 'next/link'
import { walkthroughDone } from './lib/flow'
import type { ZazenPlan } from './lib/types'
import StepLink from './StepLink'
import { usePlan } from './usePlan'

/** The deck, then the pages that are only for reading, and the backup. */
const TABS = [
  { id: 'deck', href: '/zazen/plan?step=summary', label: 'Deck' },
  { id: 'how', href: '/zazen/deck', label: 'How it works' },
  { id: 'dots', href: '/zazen/notebook', label: 'Dots' },
  { id: 'about', href: '/zazen/about', label: 'About' },
  { id: 'backup', href: '/zazen/backup', label: 'Backup' },
] as const

export type TabId = (typeof TABS)[number]['id']

/**
 * The top of every page around the deck: one row of tabs, once there is a first
 * goal. Before that there is only the name (one step at a time:
 * planning/zazen/CONTEXT.md).
 */
export default function PageTop({ plan, tab }: { plan?: ZazenPlan | null; tab?: TabId }) {
  return (
    // As tall as with the tabs, which wait for the plan to load.
    <header className="zz-screen-only mb-6 flex min-h-[4.2rem] flex-wrap items-baseline justify-between gap-x-6 sm:min-h-[2.4rem]">
      <Link href="/zazen" className="text-lg font-bold no-underline">
        Zazen
      </Link>
      {plan && walkthroughDone(plan) && (
        <nav aria-label="Zazen" className="flex basis-full flex-wrap gap-x-4 sm:basis-auto sm:gap-x-5">
          {TABS.map(({ id, href, label }) => {
            const Tab = id === 'deck' ? StepLink : Link
            return (
              <Tab key={id} href={href} className="zz-tab" aria-current={id === tab ? 'page' : undefined}>
                {label}
              </Tab>
            )
          })}
        </nav>
      )}
    </header>
  )
}

/** The same, for a page that doesn't read the plan itself. */
export function ReadTop({ page }: { page: TabId }) {
  const { plan } = usePlan()
  return <PageTop plan={plan} tab={page} />
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { walkthroughDone } from './lib/flow'
import type { ZazenPlan } from './lib/types'
import { cx } from './ui'

const LINKS = [
  { href: '/zazen', label: 'This week' },
  { href: '/zazen/deck', label: 'Deck' },
  { href: '/zazen/check-in', label: 'Check-ins' },
  { href: '/zazen/plan?step=summary', label: 'Plan' },
]

/**
 * Top bar for the pages you use after planning. The links stay out of sight
 * until the first walkthrough is done; `plan` is null while it loads.
 */
export default function LivingNav({ plan }: { plan: ZazenPlan | null }) {
  const path = usePathname()
  return (
    <header className="zz-screen-only mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <Link href="/zazen" className="text-lg font-bold no-underline">
        Zazen
      </Link>
      <nav
        aria-label="Zazen"
        className={cx(
          'flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem] font-bold',
          (!plan || !walkthroughDone(plan)) && 'invisible',
        )}
      >
        {LINKS.map((l) => {
          const base = l.href.split('?')[0]
          const current = base === '/zazen' ? path === '/zazen' : path.startsWith(base)
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={current ? 'page' : undefined}
              className={cx(
                'border-b-2 pb-0.5 no-underline',
                current
                  ? 'border-[var(--zz-red)] text-[var(--zz-graphite)]'
                  : 'border-transparent text-[var(--zz-muted)] hover:text-[var(--zz-graphite)]',
              )}
            >
              {l.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}

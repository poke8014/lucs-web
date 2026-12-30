import Link from 'next/link'
import type { ReactNode } from 'react'
import { lookAheadStart } from '../lib/ahead'
import { hasPillars } from '../lib/pillars'
import type { ZazenPlan } from '../lib/types'

/** A blank card with its first words in example gray, so they don't pass for an answer. */
function Choice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="zz-face-label">{label}</span>
      <span className="zz-choice-example" aria-hidden="true">
        {children}
      </span>
    </>
  )
}

/**
 * What the next card could be. Every flow that ends in a card starts here, and
 * nothing else does: pages that are only for reading are in the Guide tab.
 */
export default function CreatePage({
  plan,
  onGoal,
  onStamps,
  onBack,
}: {
  plan: ZazenPlan
  onGoal: () => void
  /** Missing once every goal has its stamp card. */
  onStamps?: () => void
  onBack: () => void
}) {
  return (
    <div className="mx-auto max-w-[36rem] pb-16">
      <h1 className="zz-title mb-6">What goes on the next card?</h1>
      <ul className="zz-choices">
        <li>
          <button type="button" className="zz-choice" onClick={onGoal}>
            <Choice label="Another goal">Finish my short story</Choice>
          </button>
        </li>
        {onStamps && (
          <li>
            <button type="button" className="zz-choice" onClick={onStamps}>
              <Choice label="Stamp card">
                <span className="flex flex-wrap gap-1.5 pt-1">
                  {Array.from({ length: 10 }, (_, i) => (
                    <span key={i} className="size-4 rounded-full border-[1.5px] border-dashed border-current" />
                  ))}
                </span>
              </Choice>
            </button>
          </li>
        )}
        <li>
          <Link href={hasPillars(plan) ? '/zazen/look-ahead/ideal-self' : '/zazen/look-ahead/pillars'} className="zz-choice">
            <Choice label="My ideal self">I&rsquo;m someone who&hellip;</Choice>
          </Link>
        </li>
        <li>
          <Link href="/zazen/hard-moments" className="zz-choice">
            <Choice label="Hard moments">I want to quit.</Choice>
          </Link>
        </li>
      </ul>
      <div className="mt-8 text-[var(--zz-muted)]">
        <p>Need ideas first?</p>
        <p className="flex flex-wrap gap-x-5">
          <Link href="/zazen/look-back" className="zz-link">
            Look back at {plan.year - 1}
          </Link>
          <Link href={lookAheadStart(plan)} className="zz-link">
            Look ahead to {plan.year}
          </Link>
        </p>
      </div>
      <button type="button" className="zz-btn mt-7" onClick={onBack}>
        Back to your deck
      </button>
    </div>
  )
}

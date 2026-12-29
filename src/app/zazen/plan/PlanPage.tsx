'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import DeckQuestions from '../DeckQuestions'
import { lookAheadStart } from '../lib/ahead'
import { cardFor } from '../lib/card'
import { buildDeck } from '../lib/deck'
import { isGoalSetUp } from '../lib/flow'
import { fundedGoals } from '../lib/plan'
import { namedMilestones } from '../lib/stamps'
import type { Goal, ZazenPlan } from '../lib/types'
import { CardBack, CardFront } from '../OneCard'
import PrintDeck from '../PrintDeck'
import { cx } from '../ui'
import type { PlanUpdate } from '../usePlan'

interface CardActions {
  onEdit: (goalId: string) => void
  /** Break the goal into milestones, for its stamp card. */
  onStamps: (goalId: string) => void
  onStampCard: (goalId: string) => void
}

/** One goal's daily card, and the few things to do with it. */
function OpenCard({ goal, printLabel, onEdit, onStamps, onStampCard }: CardActions & { goal: Goal; printLabel: string }) {
  // Undefined until the first turn, so the card doesn't move when the page opens.
  const [back, setBack] = useState<boolean>()
  const card = cardFor(goal)
  const hasStamps = namedMilestones(goal).length > 0
  return (
    <div>
      <div className="zz-stack">
        {/* Both sides are laid out, so the card keeps its size when it turns. */}
        <div role="group" aria-live="polite" aria-label={back ? 'Back of the card' : 'Front of the card'} className="zz-card zz-sides">
          <div className={cx(back ? 'invisible' : back === false && 'zz-deal')}>
            <CardFront card={card} />
          </div>
          <div className={back ? 'zz-deal' : 'invisible'}>
            <CardBack card={card} />
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button type="button" className="zz-btn zz-btn-small" onClick={() => setBack(!back)}>
          Turn it over
        </button>
        <button type="button" className="zz-btn zz-btn-small zz-btn-quiet" onClick={() => onEdit(goal.id)}>
          Edit
        </button>
        <button type="button" className="zz-btn zz-btn-small zz-btn-quiet" onClick={() => window.print()}>
          {printLabel}
        </button>
      </div>
      <p className="mt-5 max-w-[30rem] text-pretty">
        Copy it onto an index card, and you won&rsquo;t need this page to follow it.
      </p>
      <div className="mt-2 text-[var(--zz-muted)]">
        <p>
          Keeps slipping?{' '}
          <Link href="/zazen/change" className="zz-link">
            Redesign it
          </Link>
        </p>
        <p>
          <button type="button" className="zz-link" onClick={() => (hasStamps ? onStampCard : onStamps)(goal.id)}>
            {hasStamps ? 'See the stamp card' : 'Make a stamp card'}
          </button>
        </p>
      </div>
    </div>
  )
}

/** With several goals, each card shows its title and opens on a tap. */
function GoalCard({ goal, open, onToggle, ...rest }: CardActions & { goal: Goal; printLabel: string; open: boolean; onToggle: () => void }) {
  const id = useId()
  return (
    <>
      <h2>
        <button type="button" className={cx('zz-goal-title', !open && 'zz-card')} aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span className="zz-hand min-w-0 text-xl leading-snug break-words">{goal.title}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" className={cx('size-4 shrink-0', open && 'rotate-180')}>
            <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </button>
      </h2>
      <div id={id} hidden={!open}>
        {open && <OpenCard goal={goal} {...rest} />}
      </div>
    </>
  )
}

interface PlanPageProps extends CardActions {
  plan: ZazenPlan
  update: PlanUpdate
  /** The goal whose card is open on arrival. The first one, unless told otherwise. */
  startOpen?: string
  onSetUp: (goalId: string) => void
  /** Start the run for other goals: list, connect, choose. */
  onMore: () => void
  onFund: () => void
}

/**
 * The page after the first goal: its card, one way to plan another goal, and
 * the other pages together in one quiet row (planning/zazen/CONTEXT.md).
 */
export default function PlanPage({ plan, update, startOpen, onSetUp, onMore, onFund, ...actions }: PlanPageProps) {
  const [picked, setPicked] = useState<string | null>()
  const goals = fundedGoals(plan)
  const ready = goals.filter(isGoalSetUp)
  const openId = picked === undefined ? (ready.find((g) => g.id === startOpen) ?? ready[0])?.id : picked
  const deck = buildDeck(plan)
  /** What they would call the year, from the look ahead. */
  const movie = plan.lookAhead?.movie?.trim()
  const printLabel = deck.length > 1 ? 'Print all cards' : 'Print'
  return (
    <>
      <div className="zz-screen-only mx-auto max-w-[36rem] pb-12">
        <h1 className="sr-only">Your plan</h1>
        {movie && (
          <p className="zz-hint mb-5">
            {plan.year}: <span className="zz-hand text-lg">{movie}</span>
          </p>
        )}
        {goals.length === 0 ? (
          <div className="zz-card space-y-4">
            <p>No goal has your energy yet. Pick the ones you want a card for.</p>
            <button type="button" className="zz-btn zz-btn-primary" onClick={onFund}>
              Choose your goals
            </button>
          </div>
        ) : (
          <ol className="space-y-4">
            {goals.map((g) => (
              <li key={g.id}>
                {!isGoalSetUp(g) ? (
                  <div className="zz-card zz-goal-row">
                    <h2 className="zz-hand min-w-0 text-xl leading-snug break-words">{g.title}</h2>
                    <button type="button" className="zz-btn zz-btn-small shrink-0" onClick={() => onSetUp(g.id)}>
                      Set it up
                    </button>
                  </div>
                ) : goals.length === 1 ? (
                  <>
                    <h2 className="zz-hand mb-3 text-2xl leading-snug break-words">{g.title}</h2>
                    <OpenCard goal={g} printLabel={printLabel} {...actions} />
                  </>
                ) : (
                  <GoalCard
                    goal={g}
                    printLabel={printLabel}
                    open={g.id === openId}
                    onToggle={() => setPicked(g.id === openId ? null : g.id)}
                    {...actions}
                  />
                )}
              </li>
            ))}
          </ol>
        )}

        {ready.length > 0 && (
          <button type="button" className="zz-next-card mt-8" onClick={onMore}>
            <span aria-hidden="true">+</span> Plan another goal
          </button>
        )}

        {/* Only in plans that wrote these before the deck became one card per goal. */}
        {deck.some((c) => c.kind === 'about') && <DeckQuestions plan={plan} update={update} />}

        <nav aria-label="Other pages" className="mt-12 flex flex-wrap gap-x-5">
          <Link href="/zazen/notebook" className="zz-link">
            Dots on paper
          </Link>
          <Link href="/zazen/look-back" className="zz-link">
            Look back at {plan.year - 1}
          </Link>
          <Link href={lookAheadStart(plan)} className="zz-link">
            Look ahead to {plan.year}
          </Link>
          <Link href="/zazen/about" className="zz-link">
            What is zazen?
          </Link>
          <Link href="/zazen/backup" className="zz-link">
            Backup
          </Link>
        </nav>
      </div>
      <PrintDeck cards={deck} />
    </>
  )
}

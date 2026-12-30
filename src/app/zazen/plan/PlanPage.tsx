'use client'

import Link from 'next/link'
import { useId, useState, type ReactNode } from 'react'
import CardStack, { type TwoSides } from '../CardStack'
import DeckQuestions from '../DeckQuestions'
import { lookAheadStart } from '../lib/ahead'
import { cardFor } from '../lib/card'
import { buildDeck, type DeckCard } from '../lib/deck'
import { isGoalSetUp } from '../lib/flow'
import { fundedGoals } from '../lib/plan'
import { namedMilestones } from '../lib/stamps'
import type { Goal, ZazenPlan } from '../lib/types'
import { CardBack, CardFront } from '../OneCard'
import { AffirmationFront, AnswerBack, ProofBack, ThoughtFront } from '../PersonCards'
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
        Copy it onto an index card.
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

/** The title of a card or a pile. It is all that shows until someone taps it. */
function CardTitle({ id, open, onToggle, children }: { id: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <h2>
      <button type="button" className={cx('zz-goal-title', !open && 'zz-card')} aria-expanded={open} aria-controls={id} onClick={onToggle}>
        {children}
        <svg viewBox="0 0 16 16" aria-hidden="true" className={cx('size-4 shrink-0', open && 'rotate-180')}>
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      </button>
    </h2>
  )
}

/** With several goals, each card shows its title and opens on a tap. */
function GoalCard({ goal, open, onToggle, ...rest }: CardActions & { goal: Goal; printLabel: string; open: boolean; onToggle: () => void }) {
  const id = useId()
  return (
    <>
      <CardTitle id={id} open={open} onToggle={onToggle}>
        <span className="zz-hand min-w-0 text-xl leading-snug break-words">{goal.title}</span>
      </CardTitle>
      <div id={id} hidden={!open}>
        {open && <OpenCard goal={goal} {...rest} />}
      </div>
    </>
  )
}

/** The piles of cards about the person, which go with every goal. */
type PileId = 'ideal' | 'moments'

interface Pile {
  id: PileId
  title: string
  cards: TwoSides[]
  editHref: string
  note: string
}

function pilesFor(deck: DeckCard[]): Pile[] {
  const piles: Pile[] = [
    {
      id: 'ideal',
      title: 'My ideal self',
      cards: deck.flatMap((c) =>
        c.kind === 'ideal' ? [{ id: c.id, front: <AffirmationFront text={c.text} />, back: <ProofBack /> }] : [],
      ),
      editHref: '/zazen/look-ahead/ideal-self',
      note: 'Copy each one onto an index card. After a dot, write it on the back as proof.',
    },
    {
      id: 'moments',
      title: 'Hard moments',
      cards: deck.flatMap((c) =>
        c.kind === 'moment'
          ? [{ id: c.id, front: <ThoughtFront thought={c.thought} />, back: <AnswerBack answer={c.answer} /> }]
          : [],
      ),
      editHref: '/zazen/hard-moments',
      note: 'Copy each one onto an index card. When the thought comes up, turn it over.',
    },
  ]
  return piles.filter((p) => p.cards.length > 0)
}

function PileOfCards({ title, cards, editHref, note, open, onToggle }: Pile & { open: boolean; onToggle: () => void }) {
  const id = useId()
  return (
    <>
      <CardTitle id={id} open={open} onToggle={onToggle}>
        <span className="min-w-0 flex-1 text-xl font-bold leading-snug text-[var(--zz-graphite)]">{title}</span>
        <span className="shrink-0">{cards.length === 1 ? '1 card' : `${cards.length} cards`}</span>
      </CardTitle>
      <div id={id} hidden={!open}>
        {open && <CardStack cards={cards} editHref={editHref} note={note} />}
      </div>
    </>
  )
}

interface PlanPageProps extends CardActions {
  plan: ZazenPlan
  update: PlanUpdate
  /** The goal or pile that is open on arrival. The first goal, unless told otherwise. */
  startOpen?: string
  onSetUp: (goalId: string) => void
  /** Start the run for other goals: list, connect, choose. */
  onMore: () => void
  onFund: () => void
}

/**
 * The page after the first goal: its card, one way to plan another goal, the
 * piles of cards about the person once there are any, and the other pages
 * together in one quiet row (planning/zazen/CONTEXT.md).
 */
export default function PlanPage({ plan, update, startOpen, onSetUp, onMore, onFund, ...actions }: PlanPageProps) {
  const [picked, setPicked] = useState<string | null>()
  const goals = fundedGoals(plan)
  const ready = goals.filter(isGoalSetUp)
  const deck = buildDeck(plan)
  const piles = pilesFor(deck)
  const openId =
    picked === undefined ? ([...piles, ...ready].find((x) => x.id === startOpen) ?? ready[0])?.id : picked
  const toggle = (id: string) => setPicked(id === openId ? null : id)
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
            <p>No goals chosen yet.</p>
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
                    onToggle={() => toggle(g.id)}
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

        {piles.length > 0 && (
          <ul className="mt-8 space-y-4">
            {piles.map((p) => (
              <li key={p.id}>
                <PileOfCards {...p} open={p.id === openId} onToggle={() => toggle(p.id)} />
              </li>
            ))}
          </ul>
        )}

        {/* Only in plans that wrote these before the deck became one card per goal. */}
        {deck.some((c) => c.kind === 'about') && <DeckQuestions plan={plan} update={update} />}

        <nav aria-label="Other pages" className="mt-12 flex flex-wrap gap-x-5">
          <Link href="/zazen/notebook" className="zz-link">
            Dots on paper
          </Link>
          {!piles.some((p) => p.id === 'moments') && (
            <Link href="/zazen/hard-moments" className="zz-link">
              Cards for hard moments
            </Link>
          )}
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

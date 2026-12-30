'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import CardStack from '../CardStack'
import DeckQuestions from '../DeckQuestions'
import { buildDeck, goalCards, hardMomentCards, idealCards, type DeckCard } from '../lib/deck'
import { isGoalSetUp } from '../lib/flow'
import { fundedGoals } from '../lib/plan'
import type { Goal, ZazenPlan } from '../lib/types'
import PrintDeck from '../PrintDeck'
import type { PlanUpdate } from '../usePlan'

const QUIET = 'zz-btn zz-btn-small zz-btn-quiet'

/** What one goal put in the deck, and the few things to do with it. */
function GoalPile({ goal, start, printLabel, onEdit }: { goal: Goal; start?: string; printLabel: string; onEdit: (goalId: string) => void }) {
  return (
    <CardStack
      cards={goalCards(goal)}
      start={start}
      edit={
        <button type="button" className={QUIET} onClick={() => onEdit(goal.id)}>
          Edit
        </button>
      }
    >
      <p>Copy it onto an index card. A few words are enough.</p>
      <p className="flex flex-wrap gap-x-5 text-[var(--zz-muted)]">
        <span className="inline-flex flex-wrap items-center gap-x-1.5">
          Keeps slipping?
          <Link href="/zazen/change" className="zz-link">
            Redesign it
          </Link>
        </span>
        <button type="button" className="zz-link" onClick={() => window.print()}>
          {printLabel}
        </button>
      </p>
    </CardStack>
  )
}

/** The piles of cards about the person, which go with every goal. */
function personPiles(plan: ZazenPlan) {
  return [
    {
      id: 'ideal',
      title: 'My ideal self',
      cards: idealCards(plan),
      editHref: '/zazen/look-ahead/ideal-self',
      note: 'Copy each one onto an index card. After a dot, write it on the back as proof.',
    },
    {
      id: 'moments',
      title: 'Hard moments',
      cards: hardMomentCards(plan),
      editHref: '/zazen/hard-moments',
      note: 'Copy each one onto an index card. When the thought comes up, turn it over.',
    },
  ].filter((p) => p.cards.length > 0)
}

interface Pile {
  id: string
  title: ReactNode
  cards: DeckCard[]
  body: ReactNode
}

/** A pile that is closed shows only its title. */
function ClosedPile({ title, cards, onOpen }: Pile & { onOpen: () => void }) {
  return (
    <h2>
      <button type="button" className="zz-card zz-pile-title" aria-expanded={false} onClick={onOpen}>
        <span className="min-w-0 flex-1 text-xl leading-snug break-words">{title}</span>
        <span className="shrink-0">{cards.length === 1 ? '1 card' : `${cards.length} cards`}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0">
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      </button>
    </h2>
  )
}

/**
 * The deck, after the first goal: a pile for each goal, the piles about the
 * person once there are any, and a blank card to make more. One pile is open,
 * and the card on top says what it is. Pages that are only for reading are in
 * the Guide tab (planning/zazen/CONTEXT.md).
 */
export default function PlanPage({
  plan,
  update,
  startOpen,
  onEdit,
  onSetUp,
  onCreate,
  onFund,
}: {
  plan: ZazenPlan
  update: PlanUpdate
  /** The pile that is open on arrival, or the card on top of it. The first goal, unless told otherwise. */
  startOpen?: string
  onEdit: (goalId: string) => void
  onSetUp: (goalId: string) => void
  onCreate: () => void
  onFund: () => void
}) {
  const [picked, setPicked] = useState<string>()
  const openPile = useRef<HTMLDivElement>(null)
  // The title that was tapped is gone, so the pile it opened takes the focus.
  useEffect(() => {
    if (picked) openPile.current?.focus()
  }, [picked])

  const goals = fundedGoals(plan)
  const deck = buildDeck(plan)
  const printLabel = deck.length > 1 ? 'Print all cards' : 'Print'
  const goalPile = (g: Goal): Pile => ({
    id: g.id,
    title: <span className="zz-hand">{g.title}</span>,
    cards: goalCards(g),
    body: <GoalPile goal={g} start={startOpen} printLabel={printLabel} onEdit={onEdit} />,
  })
  const aboutThem = personPiles(plan).map(({ editHref, note, ...pile }): Pile => ({
    ...pile,
    title: <span className="font-bold text-[var(--zz-graphite)]">{pile.title}</span>,
    body: (
      <CardStack
        cards={pile.cards}
        start={startOpen}
        edit={
          <Link href={editHref} className={QUIET}>
            Edit
          </Link>
        }
      >
        <p>{note}</p>
      </CardStack>
    ),
  }))
  const piles = [...goals.filter(isGoalSetUp).map(goalPile), ...aboutThem]
  const asked = piles.find((p) => p.id === startOpen || p.cards.some((c) => c.id === startOpen))
  const openId = (piles.find((p) => p.id === picked) ?? asked ?? piles[0])?.id
  const showPile = (pile: Pile) => (
    <li key={pile.id}>
      {pile.id === openId ? (
        <div ref={openPile} tabIndex={-1} className="pb-5 outline-none">
          <h2 className="sr-only">{pile.title}</h2>
          {pile.body}
        </div>
      ) : (
        <ClosedPile {...pile} onOpen={() => setPicked(pile.id)} />
      )}
    </li>
  )
  /** What they would call the year, from the look ahead. */
  const movie = plan.lookAhead?.movie?.trim()

  return (
    <>
      <div className="zz-screen-only mx-auto max-w-[36rem] pb-16">
        <h1 className="sr-only">Your deck</h1>
        {movie && (
          <p className="zz-hint mb-5">
            {plan.year}: <span className="zz-hand text-lg">{movie}</span>
          </p>
        )}
        {goals.length === 0 && (
          <div className="zz-card mb-4 space-y-4">
            <p>No goals chosen yet.</p>
            <button type="button" className="zz-btn zz-btn-primary" onClick={onFund}>
              Choose your goals
            </button>
          </div>
        )}
        <ul className="space-y-4">
          {goals.map((g) =>
            isGoalSetUp(g) ? (
              showPile(goalPile(g))
            ) : (
              <li key={g.id} className="zz-card zz-goal-row">
                <h2 className="zz-hand min-w-0 text-xl leading-snug break-words">{g.title}</h2>
                <button type="button" className="zz-btn zz-btn-small shrink-0" onClick={() => onSetUp(g.id)}>
                  Set it up
                </button>
              </li>
            ),
          )}
          {aboutThem.map(showPile)}
        </ul>

        {/* Only in plans that wrote these before the deck became one card per goal. */}
        {deck.some((c) => c.kind === 'about') && <DeckQuestions plan={plan} update={update} />}

        {piles.length > 0 && (
          <button type="button" className="zz-template mt-8" onClick={onCreate}>
            <span className="zz-face-label">
              <span aria-hidden="true">+</span> Create more cards
            </span>
          </button>
        )}
      </div>
      <PrintDeck cards={deck} />
    </>
  )
}

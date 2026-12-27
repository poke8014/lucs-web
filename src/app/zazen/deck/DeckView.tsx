'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import CardFace from '../CardFace'
import { buildDeck } from '../lib/living'
import { cardsWritten, paperReadyGoals } from '../lib/flow'
import { fundedGoals } from '../lib/plan'
import LivingNav from '../LivingNav'
import { LoadingCard } from '../ui'
import { usePlan } from '../usePlan'
import DeckQuestions from './DeckQuestions'

export default function DeckView() {
  const { ready, plan, update } = usePlan()
  const [index, setIndex] = useState(0)
  const [deal, setDeal] = useState(0)
  const touchX = useRef<number | null>(null)
  const cards = plan ? buildDeck(plan) : []
  const count = cards.length
  const safeIndex = Math.min(index, Math.max(0, count - 1))

  const go = (delta: number) => {
    if (count === 0) return
    setIndex((i) => (Math.min(i, count - 1) + delta + count) % count)
    setDeal((d) => d + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!ready || !plan) {
    return (
      <main className="mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8">
        <LoadingCard />
      </main>
    )
  }

  const card = cards[safeIndex]

  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <LivingNav plan={plan} />

      <div className="zz-screen-only">
        <header className="mb-6">
          <h1 className="zz-title">Your deck</h1>
          <p className="zz-lede">
            {cardsWritten(plan)
              ? 'Your handwritten cards are the real ones: read them through in the morning. This copy is for when they aren’t with you, and nothing here is shared.'
              : 'Your plan as a set of cards, to read through in the morning. Nothing here is shared.'}
          </p>
        </header>

        {!cardsWritten(plan) && paperReadyGoals(plan).length > 0 && (
          <p className="zz-note mb-6">
            They stick better on paper.{' '}
            <Link href="/zazen/plan?step=stamps&paper=1" className="underline">
              Make your cards by hand
            </Link>
          </p>
        )}

        {fundedGoals(plan).length === 0 && (
          <p className="zz-note mb-6">
            Your deck fills in as you plan.{' '}
            <Link href="/zazen/plan" className="underline">
              Continue your plan
            </Link>
          </p>
        )}

        <div
          className="zz-stack mx-auto max-w-[36rem]"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            touchX.current = null
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
          }}
        >
          <article
            key={`${card.id}-${deal}`}
            className="zz-card zz-deal flex min-h-[16rem] flex-col sm:aspect-[5/3] sm:min-h-0"
            aria-live="polite"
            aria-label={`Card ${safeIndex + 1} of ${count}`}
          >
            <CardFace card={card} big />
          </article>
        </div>

        <div className="mx-auto mt-6 flex max-w-[36rem] items-center justify-between gap-3">
          <button type="button" className="zz-btn" onClick={() => go(-1)} aria-label="Previous card">
            Previous
          </button>
          <span className="zz-hint tabular-nums">
            {safeIndex + 1} of {count}
          </span>
          <button type="button" className="zz-btn zz-btn-primary" onClick={() => go(1)} aria-label="Next card">
            Next
          </button>
        </div>

        <div className="mx-auto mt-8 flex max-w-[36rem] flex-wrap gap-2">
          <button type="button" className="zz-btn" onClick={() => window.print()}>
            Print as index cards
          </button>
          <Link href="/zazen/plan?step=summary" className="zz-btn zz-btn-quiet">
            Edit what&rsquo;s on the cards
          </Link>
        </div>

        <DeckQuestions plan={plan} update={update} />
      </div>

      <section className="zz-print-only" aria-hidden="true">
        <div className="zz-print-grid">
          {cards.map((c) => (
            <div key={c.id} className="zz-print-card">
              <CardFace card={c} />
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

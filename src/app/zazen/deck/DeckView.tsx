'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import CardFace from '../CardFace'
import { buildDeck, type DeckCard } from '../lib/deck'
import LivingNav from '../LivingNav'
import { CardBack, CardFront } from '../OneCard'
import StampCard from '../StampCard'
import { LoadingCard } from '../ui'
import { usePlan } from '../usePlan'
import DeckQuestions from './DeckQuestions'

function Face({ card, back, print }: { card: DeckCard; back: boolean; print?: boolean }) {
  if (card.kind === 'about') return <CardFace card={card} big={!print} />
  if (card.kind === 'stamps') return <StampCard card={card.content} print={print} />
  return back ? <CardBack card={card.content} print={print} /> : <CardFront card={card.content} print={print} />
}

/** A daily card for each goal, which turns over, and its stamp card if it has one. */
export default function DeckView() {
  const { ready, plan, update } = usePlan()
  const [index, setIndex] = useState(0)
  const [back, setBack] = useState(false)
  const [deal, setDeal] = useState(0)
  const touchX = useRef<number | null>(null)
  const cards = plan ? buildDeck(plan) : []
  const count = cards.length
  const safeIndex = Math.min(index, Math.max(0, count - 1))
  const card = cards.at(safeIndex)
  const turns = card?.kind === 'goal'

  const go = (delta: number) => {
    if (count < 2) return
    setIndex((safeIndex + delta + count) % count)
    setBack(false)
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

  const hasAbout = cards.some((c) => c.kind === 'about')

  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <LivingNav plan={plan} />

      <div className="zz-screen-only">
        <header className="mb-6">
          <h1 className="zz-title">{count > 1 ? 'Your cards' : 'Your card'}</h1>
          <p className="zz-lede">
            {count > 0
              ? 'The one you wrote by hand is the real one. This is a copy, and nothing here is shared.'
              : 'Your card appears here once a goal has a plan.'}
          </p>
        </header>

        {!card ? (
          <Link href="/zazen/plan" className="zz-btn zz-btn-primary">
            Continue your plan
          </Link>
        ) : (
          <>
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
                key={`${card.id}-${deal}-${back}`}
                className="zz-card zz-deal min-h-[18rem]"
                aria-live="polite"
                aria-label={`${count > 1 ? `Card ${safeIndex + 1} of ${count}, ` : ''}${turns && back ? 'back' : 'front'}`}
              >
                <Face card={card} back={back} />
              </article>
            </div>

            <div className="mx-auto mt-6 flex max-w-[36rem] flex-wrap items-center justify-between gap-3">
              {count > 1 && (
                <button type="button" className="zz-btn" onClick={() => go(-1)} aria-label="Previous card">
                  Previous
                </button>
              )}
              {turns && (
                <button type="button" className="zz-btn" onClick={() => setBack(!back)}>
                  Turn it over
                </button>
              )}
              {count > 1 && (
                <button type="button" className="zz-btn zz-btn-primary" onClick={() => go(1)} aria-label="Next card">
                  Next
                </button>
              )}
            </div>
            {count > 1 && (
              <p className="zz-hint mt-3 text-center tabular-nums">
                {safeIndex + 1} of {count}
              </p>
            )}

            <div className="mx-auto mt-8 flex max-w-[36rem] flex-wrap gap-2">
              <button type="button" className="zz-btn" onClick={() => window.print()}>
                {count > 1 ? 'Print the cards' : 'Print the card'}
              </button>
              <Link href="/zazen/plan?step=summary" className="zz-btn zz-btn-quiet">
                Edit what&rsquo;s on {count > 1 ? 'them' : 'it'}
              </Link>
            </div>
          </>
        )}

        {hasAbout && <DeckQuestions plan={plan} update={update} />}
      </div>

      <section className="zz-print-only" aria-hidden="true">
        <div className="zz-print-grid">
          {cards.flatMap((c) =>
            (c.kind === 'goal' ? [false, true] : [false]).map((side) => (
              <div key={`${c.id}-${side}`} className="zz-print-card">
                <Face card={c} back={side} print />
              </div>
            )),
          )}
        </div>
      </section>
    </main>
  )
}

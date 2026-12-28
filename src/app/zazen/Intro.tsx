'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { cx } from './ui'

/** Tells the planner to bring its first card in gently. */
const FIRST_CARD = '/zazen/plan?from=start'

/** Time for one screen to fade out before the next: matches .zz-fade-away. */
const FADE_OUT_MS = 350

/** How long the note stays before the first question comes up by itself. */
const NOTE_MS = 9_000

function prefersStill(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Fade a screen out, then do something. */
function useFadeOut(then: () => void): [leaving: boolean, leave: () => void] {
  const [leaving, setLeaving] = useState(false)
  const after = useRef(then)
  useEffect(() => {
    after.current = then
  })
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(() => after.current(), prefersStill() ? 0 : FADE_OUT_MS)
    return () => clearTimeout(timer)
  }, [leaving])
  return [leaving, () => setLeaving(true)]
}

/** Start screen, then a word on the name, then the first question. Someone coming back skips the word. */
export default function Intro({ resume }: { resume: boolean }) {
  const [started, setStarted] = useState(false)
  return started ? <NameNote /> : <StartScreen resume={resume} onStart={() => setStarted(true)} />
}

function StartScreen({ resume, onStart }: { resume: boolean; onStart: () => void }) {
  const [leaving, leave] = useFadeOut(onStart)
  return (
    <main className={cx('zz-screen', leaving && 'zz-fade-away')}>
      <Link href="/" className="zz-hint justify-self-start no-underline hover:underline">
        lucttang.dev
      </Link>

      <div className="zz-fade-up space-y-8 text-center">
        <div>
          <h1 className="text-[clamp(4rem,2rem+11vw,8.5rem)] font-bold leading-none tracking-[-0.045em]">Zazen</h1>
          <p className="mt-4 text-xl text-[var(--zz-muted)] text-balance sm:text-2xl">
            Turn one goal into small steps you can come back to.
          </p>
        </div>
        <Link
          href="/zazen/plan"
          className="zz-btn zz-btn-primary min-w-[11rem] text-lg"
          onClick={(e) => {
            // Opening it in a new tab goes straight to the planner.
            if (resume || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            leave()
          }}
        >
          {resume ? 'Continue where you left off' : 'Start'}
        </Link>
        <p className="zz-hint mx-auto max-w-[24rem] text-balance">
          One question is enough for today. Your answers stay in this browser, and so does your place.
        </p>
      </div>

      <Link href="/zazen/about" className="zz-hint justify-self-center underline">
        What is zazen?
      </Link>
    </main>
  )
}

/**
 * Where the name comes from, in two sentences. The first question follows by
 * itself, unless someone is using the keyboard (or asked for less motion):
 * then the page waits for them, so nobody loses the text halfway through.
 */
function NameNote() {
  const router = useRouter()
  const [leaving, leave] = useFadeOut(() => router.push(FIRST_CARD))
  const screen = useRef<HTMLElement>(null)
  const onward = useRef(leave)
  useEffect(() => {
    onward.current = leave
  })

  useEffect(() => {
    router.prefetch(FIRST_CARD)
    screen.current?.focus({ preventScroll: true })
    if (prefersStill()) return
    const timer = setTimeout(() => onward.current(), NOTE_MS)
    const wait = (e: KeyboardEvent) => {
      if (!e.repeat) clearTimeout(timer)
    }
    window.addEventListener('keydown', wait)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', wait)
    }
  }, [router])

  return (
    <main ref={screen} tabIndex={-1} className={cx('zz-screen outline-none', leaving && 'zz-fade-away')}>
      <span />
      <div className="mx-auto max-w-[38rem] space-y-6 text-[clamp(1.45rem,1.1rem+1.7vw,2.1rem)] leading-snug text-pretty">
        <p className="zz-note-line">
          Zazen is seated meditation in Zen Buddhism, where taking the posture is already the practice.
        </p>
        <p className="zz-note-line">
          This page borrows that idea: show up for your goal, even for a minute, and you have begun.
        </p>
      </div>
      <div className="zz-note-line flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <button type="button" className="zz-btn" onClick={leave}>
          Continue
        </button>
        <Link href="/zazen/about" className="zz-hint underline">
          More about zazen
        </Link>
      </div>
    </main>
  )
}

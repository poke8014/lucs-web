'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { cx } from './ui'

/** Tells the planner to bring its first card in gently. */
const FIRST_CARD = '/zazen/plan?from=start'

/** Time for one screen to fade out before the next: matches .zz-fade-away. */
const FADE_OUT_MS = 350

function prefersStill(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Start screen, then a word on the name, then the first question. Someone coming back skips the word. */
export default function Intro({ resume }: { resume: boolean }) {
  const router = useRouter()
  const [started, setStarted] = useState(false)
  useEffect(() => router.prefetch(FIRST_CARD), [router])

  const toPlanner = () => router.push(FIRST_CARD)
  if (started) return <NameNote onDone={toPlanner} />
  return <StartScreen resume={resume} onDone={resume ? toPlanner : () => setStarted(true)} />
}

/**
 * A screen with one way forward: a click anywhere, or Enter or Space. It waits
 * for that however long it takes. The hint is a real button, so the keyboard
 * and screen readers have something to land on.
 */
function ClickThrough({
  hint,
  hintClass,
  className,
  onHintShown,
  onClickThrough,
  children,
}: {
  /** Finishes "Click anywhere to ...". */
  hint: string
  hintClass?: string
  className?: string
  onHintShown?: () => void
  onClickThrough: () => void
  children: ReactNode
}) {
  const screen = useRef<HTMLElement>(null)
  useEffect(() => screen.current?.focus({ preventScroll: true }), [])

  function click(e: MouseEvent) {
    // The second half of a double click, or the end of selecting some text.
    if (e.detail > 1 || window.getSelection()?.toString()) return
    onClickThrough()
  }

  function press(e: KeyboardEvent) {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault() // or the button would count the same press as a click too
    onClickThrough()
  }

  return (
    <main ref={screen} tabIndex={-1} className={cx('zz-screen', className)} onClick={click} onKeyDown={press}>
      {children}
      <button type="button" className={cx('zz-screen-hint', hintClass)} onAnimationEnd={onHintShown}>
        <span className="pointer-coarse:hidden">Click</span>
        <span className="hidden pointer-coarse:inline">Tap</span> anywhere to {hint}
      </button>
    </main>
  )
}

/** Fade a screen out, then move on. */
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

function StartScreen({ resume, onDone }: { resume: boolean; onDone: () => void }) {
  const [leaving, leave] = useFadeOut(onDone)
  return (
    <ClickThrough
      hint={resume ? 'continue' : 'start'}
      hintClass="zz-fade-up"
      className={cx(leaving && 'zz-fade-away')}
      onClickThrough={leave}
    >
      <div className="zz-fade-up text-center">
        <h1 className="text-[clamp(4rem,2rem+11vw,8.5rem)] font-bold leading-none tracking-[-0.045em]">Zazen</h1>
        <p className="mt-5 text-xl text-[var(--zz-muted)] text-balance sm:text-2xl">
          Break big goals into breath-sized steps.
        </p>
      </div>
    </ClickThrough>
  )
}

/**
 * Where the name comes from, in two sentences. A click while they are still
 * fading in brings up the rest, so nobody skips a sentence they haven't seen.
 */
function NameNote({ onDone }: { onDone: () => void }) {
  const [leaving, leave] = useFadeOut(onDone)
  const [shown, setShown] = useState(prefersStill)
  return (
    <ClickThrough
      hint="continue"
      hintClass="zz-note-line"
      className={cx(shown && 'zz-note-shown', leaving && 'zz-fade-away')}
      onHintShown={() => setShown(true)}
      onClickThrough={shown ? leave : () => setShown(true)}
    >
      <div className="mx-auto max-w-[38rem] space-y-6 text-[clamp(1.45rem,1.1rem+1.7vw,2.1rem)] leading-snug text-pretty">
        <p className="zz-note-line">
          Zazen is seated meditation in Zen Buddhism, where taking the posture is already the practice.
        </p>
        <p className="zz-note-line">
          This page borrows that idea: show up for your goals, even for a minute, and you have begun.
        </p>
      </div>
    </ClickThrough>
  )
}

'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import ClickThrough, { FADE_OUT_MS, prefersStill } from './ClickThrough'
import { cx } from './ui'

/** Tells the planner to bring its first card in gently. */
const FIRST_CARD = '/zazen/plan?from=start'

/** Start screen, then a word on the name, then the first question. Someone coming back skips the word. */
export default function Intro({ resume }: { resume: boolean }) {
  const router = useRouter()
  const [started, setStarted] = useState(false)
  useEffect(() => router.prefetch(FIRST_CARD), [router])

  const toPlanner = () => router.push(FIRST_CARD)
  if (started) return <NameNote onDone={toPlanner} />
  return <StartScreen resume={resume} onDone={resume ? toPlanner : () => setStarted(true)} />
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
          Consistent effort, lasting momentum.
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
          We&rsquo;ll transfer this idea to your goals: show up, even for a minute, and you have begun.
        </p>
      </div>
    </ClickThrough>
  )
}

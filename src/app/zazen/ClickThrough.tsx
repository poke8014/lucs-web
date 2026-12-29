'use client'

import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { cx } from './ui'

/** Time for one screen to fade out before the next: matches .zz-fade-away. */
export const FADE_OUT_MS = 350

export function prefersStill(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * A screen with one way forward: a click anywhere, or Enter or Space. It waits
 * for that however long it takes. The hint is a real button, so the keyboard
 * and screen readers have something to land on.
 */
export default function ClickThrough({
  hint,
  hintClass,
  className,
  dialog,
  onHintShown,
  onClickThrough,
  children,
}: {
  /** Finishes "Click anywhere to ...". */
  hint: string
  hintClass?: string
  className?: string
  /** Its name, when it lies over a page instead of being one. */
  dialog?: string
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
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault() // or the button would count the same press as a click too
    e.nativeEvent.stopImmediatePropagation() // or the planner would press Next with it: see useEnterForNext
    if (!e.repeat) onClickThrough()
  }

  const Screen = dialog ? 'section' : 'main'
  return (
    <Screen
      ref={screen}
      tabIndex={-1}
      className={cx('zz-screen', className)}
      {...(dialog && { role: 'dialog', 'aria-modal': true, 'aria-label': dialog })}
      onClick={click}
      onKeyDown={press}
    >
      {children}
      <button type="button" className={cx('zz-screen-hint', hintClass)} onAnimationEnd={onHintShown}>
        <span className="pointer-coarse:hidden">Click</span>
        <span className="hidden pointer-coarse:inline">Tap</span> anywhere to {hint}
      </button>
    </Screen>
  )
}

'use client'

import { useEffect, useId, useRef, useState } from 'react'
import ClickThrough, { prefersStill } from '../ClickThrough'
import { GROUP_INVITE } from '../lib/group'
import { cx } from '../ui'

/**
 * A question to answer out loud for the friends at the table. It fades in over
 * the card just answered and waits for a click, however long they talk. A click
 * while it is still fading in shows it all first, so nobody skips what they
 * haven't seen.
 */
export function GroupScreen({ text, leaving, onDone }: { text: string; leaving: boolean; onDone: () => void }) {
  const [shown, setShown] = useState(prefersStill)
  return (
    <ClickThrough
      dialog="Share with the group"
      hint="continue"
      hintClass="zz-group-line"
      className={cx('zz-over zz-screen-only', shown && 'zz-group-shown', leaving && 'zz-fade-away')}
      onHintShown={() => setShown(true)}
      onClickThrough={() => {
        if (leaving) return
        if (shown) onDone()
        else setShown(true)
      }}
    >
      <div className="mx-auto w-full max-w-[38rem] space-y-3">
        <p className="zz-group-line font-bold text-[var(--zz-muted)]">{GROUP_INVITE}</p>
        <p className="zz-group-line text-[clamp(1.45rem,1.1rem+1.7vw,2.1rem)] leading-snug text-pretty">{text}</p>
      </div>
    </ClickThrough>
  )
}

/** The same question, once it has come up: behind a "?" in the corner of the card. */
export function GroupTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={box} className="zz-group-tip zz-screen-only">
      <button
        type="button"
        aria-label="Show what to share with the group"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        ?
      </button>
      <div id={id} role="status">
        {open && (
          <div className="zz-group-bubble">
            <p className="zz-hint font-bold">{GROUP_INVITE}</p>
            <p>{text}</p>
          </div>
        )}
      </div>
    </div>
  )
}

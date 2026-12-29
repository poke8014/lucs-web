import { useEffect, type RefObject } from 'react'

/**
 * Enter means "next" on every step of the planner, wherever it is pressed: in
 * a short answer, in a long one, after tapping a number, or with nothing
 * selected at all. It presses the Next button, so whatever holds that button
 * back holds Enter back too.
 */
export function useEnterForNext(next: RefObject<HTMLButtonElement | null>) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Enter' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || !next.current) return
      const control = e.target instanceof Element ? e.target.closest('button, a, select, summary') : null
      // Buttons and links keep their own Enter. A choice already made has nothing left to do, so it moves on.
      if (control && control.getAttribute('aria-checked') !== 'true') return
      e.preventDefault()
      // Holding the key down shouldn't race through the questions.
      if (!e.repeat) next.current.click()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [next])
}

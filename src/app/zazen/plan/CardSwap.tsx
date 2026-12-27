'use client'

import { Component, type ReactNode, type RefObject } from 'react'

interface Props {
  /** Changes when a different card is shown. */
  cardKey: string
  cardRef: RefObject<HTMLDivElement | null>
  children: ReactNode
}

type Leaving = { copy: HTMLElement; root: Element } | null

/**
 * Lets the old question fade out while the new one fades in. The new card is
 * live at once; what leaves is an inert copy, pinned where the old card was on
 * screen, so typing and quick clicks never wait for the animation.
 *
 * A class because only getSnapshotBeforeUpdate sees the old card in place, which
 * also covers the browser's back button.
 */
export default class CardSwap extends Component<Props> {
  private copy: HTMLElement | null = null

  getSnapshotBeforeUpdate(prev: Props): Leaving {
    if (prev.cardKey === this.props.cardKey) return null
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    const card = this.props.cardRef.current
    const root = card?.closest('.zazen')
    if (!card || !root) return null

    const box = card.getBoundingClientRect()
    const copy = card.cloneNode(true) as HTMLElement
    for (const el of [copy, ...copy.querySelectorAll('[id]')]) el.removeAttribute('id')
    copy.inert = true
    copy.setAttribute('aria-hidden', 'true')
    copy.classList.remove('zz-swap')
    copy.classList.add('zz-leave')
    Object.assign(copy.style, {
      top: `${box.top}px`,
      left: `${box.left}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    })
    return { copy, root }
  }

  componentDidUpdate(prev: Props, _state: unknown, leaving: Leaving) {
    if (prev.cardKey === this.props.cardKey) return
    this.copy?.remove()
    this.copy = null
    if (!leaving) return
    const { copy, root } = leaving
    copy.addEventListener('animationend', () => copy.remove())
    root.append(copy)
    this.copy = copy
  }

  componentWillUnmount() {
    this.copy?.remove()
  }

  render() {
    return this.props.children
  }
}

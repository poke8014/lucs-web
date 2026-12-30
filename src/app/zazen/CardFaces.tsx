import type { ReactNode } from 'react'
import { DotKey } from './Dots'
import type { DeckCard } from './lib/deck'
import { CELEBRATION_LENGTH } from './lib/stamps'

// Both sides of every card in the deck, on screen and in print. A side is a
// printed label over the colored line and one thing under it, always a statement and
// never a question. How big the words are depends on how many there are: see .zz-face
// in zazen.css.

function Side({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="zz-face">
      <p className="zz-face-label">{label}</p>
      {children}
    </div>
  )
}

/** An answer, the way it was written. Without one there is a line to write on. */
function Answer({ children: text }: { children: string | undefined }) {
  if (!text) {
    return (
      <p className="zz-face-blank">
        <span className="sr-only">Still blank</span>
      </p>
    )
  }
  return (
    <p className="zz-hand zz-face-answer" data-length={text.length <= 48 ? 'short' : text.length > 130 ? 'long' : undefined}>
      {text}
    </p>
  )
}

/** A spot to stamp for each milestone. The ones without a name get theirs on paper. */
function Milestones({ spots, from = 1 }: { spots: string[]; from?: number }) {
  return (
    <ol start={from} className="zz-milestones" data-long={spots.some((m) => m.length > 38) ? '' : undefined}>
      {spots.map((text, i) => (
        <li key={i}>
          <span className="zz-spot" aria-hidden="true">
            {from + i}
          </span>
          {text ? (
            <span className="zz-hand min-w-0 break-words">{text}</span>
          ) : (
            <span className="zz-blank-line">
              <span className="sr-only">Still to be named</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

/** How to celebrate, on one line with its label, so the milestones get the rest of the side. */
function WhenFull({ celebration }: { celebration: string | undefined }) {
  if (!celebration) {
    return (
      <span className="flex gap-2">
        When it is full
        <span className="zz-blank-line">
          <span className="sr-only">Still blank</span>
        </span>
      </span>
    )
  }
  return (
    <span data-long={celebration.length > CELEBRATION_LENGTH ? '' : undefined}>
      When it is full <span className="zz-hand">{celebration}</span>
    </span>
  )
}

export function Front({ card }: { card: DeckCard }) {
  switch (card.kind) {
    case 'goal':
      return (
        <Side label="Goal">
          <Answer>{card.goal}</Answer>
        </Side>
      )
    case 'step':
      return (
        <Side label={card.often}>
          <Answer>{card.action}</Answer>
          {card.when && (
            <p className="zz-face-when">
              When <span className="zz-hand">{card.when}</span>
            </p>
          )}
        </Side>
      )
    case 'stamps':
      return (
        <Side label={<span className="zz-hand">{card.goal}</span>}>
          <Milestones spots={card.front} />
        </Side>
      )
    case 'ideal':
      return (
        <Side label="My ideal self">
          <Answer>{card.text}</Answer>
        </Side>
      )
    case 'about':
      return (
        <Side label={card.head}>
          <ul className="zz-face-list">
            {card.lines.map((line, i) => (
              <li key={i} className="zz-hand">
                {line}
              </li>
            ))}
          </ul>
        </Side>
      )
  }
}

/** The side for when it is needed: forgot why, a dot to draw, a full stamp card, proof. */
export function Back({ card }: { card: DeckCard }) {
  switch (card.kind) {
    case 'goal':
      return (
        <Side label="Why">
          <Answer>{card.why}</Answer>
        </Side>
      )
    case 'step':
      return (
        <Side label="A dot each time">
          <div className="zz-dot-room">
            <DotKey />
          </div>
        </Side>
      )
    case 'stamps':
      if (card.back.length === 0) {
        return (
          <Side label="When it is full">
            <Answer>{card.celebration}</Answer>
          </Side>
        )
      }
      return (
        <Side label={<WhenFull celebration={card.celebration} />}>
          <Milestones spots={card.back} from={card.front.length + 1} />
        </Side>
      )
    case 'ideal':
      return (
        <Side label="Proof">
          {[1, 2, 3].map((n) => (
            <p key={n} className="zz-face-blank" aria-hidden="true" />
          ))}
        </Side>
      )
    case 'about':
      return null
  }
}

/** Whether there is anything on the back to read. What gets written there by hand doesn't count. */
export function hasWordsOnBack(card: DeckCard): boolean {
  switch (card.kind) {
    case 'goal':
      return !!card.why
    case 'step':
      return true
    case 'stamps':
      return card.back.length > 0 || !!card.celebration
    case 'ideal':
    case 'about':
      return false
  }
}

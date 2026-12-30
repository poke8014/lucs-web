import type { ReactNode } from 'react'
import { DotKey } from './Dots'
import type { DeckCard } from './lib/deck'

// Both sides of every card in the deck, on screen and in print. A side is a
// printed label over the colored line and one thing under it. How big the words are
// depends on how many there are: see .zz-face in zazen.css.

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
function Milestones({ spots }: { spots: string[] }) {
  return (
    <ol
      className="zz-milestones"
      data-many={spots.length > 5 ? '' : undefined}
      // Ten long ones still have to fit an index card when they are printed.
      data-tight={spots.length > 5 && spots.some((m) => m.length > 38) ? '' : undefined}
    >
      {spots.map((text, i) => (
        <li key={i}>
          <span className="zz-spot" aria-hidden="true">
            {i + 1}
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
          <div className="zz-face-blanks" data-long={(card.when ?? '').length + card.action.length > 150 ? '' : undefined}>
            {card.when && (
              <p>
                <span className="zz-hint">When</span>
                <span className="zz-hand">{card.when}</span>
              </p>
            )}
            <p>
              <span className="zz-hint">I will</span>
              <span className="zz-hand">{card.action}</span>
            </p>
          </div>
        </Side>
      )
    case 'slip':
      return (
        <Side label="What could get in the way">
          <Answer>{card.risk}</Answer>
        </Side>
      )
    case 'stamps':
      return (
        <Side label={<span className="zz-hand">{card.goal}</span>}>
          <Milestones spots={card.spots} />
        </Side>
      )
    case 'ideal':
      return (
        <Side label="My ideal self">
          <Answer>{card.text}</Answer>
        </Side>
      )
    case 'moment':
      return (
        <Side label="Hard moment">
          <Answer>{card.thought}</Answer>
        </Side>
      )
    case 'about':
      return (
        <Side label={card.head}>
          <ul className="zz-face-blanks" data-long="">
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

/** The side for when it is needed: forgot why, a rough day, something in the way. */
export function Back({ card }: { card: DeckCard }) {
  switch (card.kind) {
    case 'goal':
      return (
        <Side label="Why">
          <Answer>{card.why}</Answer>
          <div className="zz-dot-room">
            <p className="zz-hint">A dot each time</p>
            <DotKey />
          </div>
        </Side>
      )
    case 'step':
      return (
        <Side label="On a rough day, it is enough to">
          <Answer>{card.rough}</Answer>
        </Side>
      )
    case 'slip':
      return (
        <Side label={card.label}>
          <Answer>{card.wayBack}</Answer>
        </Side>
      )
    case 'stamps':
      return (
        <Side label="When it is full">
          <Answer>{card.celebration}</Answer>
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
    case 'moment':
      return (
        <Side label="Another way to look at it">
          <Answer>{card.answer}</Answer>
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
    case 'slip':
    case 'moment':
      return true
    case 'step':
      return !!card.rough
    case 'stamps':
      return !!card.celebration
    case 'ideal':
    case 'about':
      return false
  }
}

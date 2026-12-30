import type { ReactNode } from 'react'
import { cx } from './ui'

// The faces of the cards about the person, which go with every goal: who they
// are becoming, and what to turn to in a hard moment. Copied by hand like the rest.

function Middle({ children, print, small }: { children: ReactNode; print?: boolean; small?: boolean }) {
  return (
    <div className="flex h-full flex-col justify-center">
      <p
        className={cx(
          'zz-hand leading-snug break-words text-balance',
          print ? (small ? 'text-[14pt]' : 'text-[18pt]') : small ? 'text-[1.3rem]' : 'text-[1.6rem]',
        )}
      >
        {children}
      </p>
    </div>
  )
}

/** "I'm someone who ...", as if it is already true. */
export function AffirmationFront({ text, print }: { text: string; print?: boolean }) {
  return <Middle print={print}>{text}</Middle>
}

/** Room to write down each time it was true. */
export function ProofBack() {
  return (
    <div className="flex h-full flex-col">
      <p className="zz-label">Proof</p>
      <div className="flex-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="block h-10 border-b-[1.5px] border-[var(--zz-rule)]" />
        ))}
      </div>
    </div>
  )
}

export function ThoughtFront({ thought, print }: { thought: string; print?: boolean }) {
  return <Middle print={print}>{thought}</Middle>
}

export function AnswerBack({ answer, print }: { answer: string; print?: boolean }) {
  return (
    <Middle print={print} small>
      {answer}
    </Middle>
  )
}

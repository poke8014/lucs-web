import CopyCard from '../../CopyCard'
import { goalCard } from '../../lib/card'
import { CardHead } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

/** The first card, copied by hand. A reminder: the whole plan is on the page before it. */
export function CardStep({ goal }: GoalStepProps) {
  return (
    <>
      <CardHead title="Copy this onto an index card." />
      <div className="space-y-6">
        <p>A few words are enough. It only has to remind you.</p>
        <CopyCard card={goalCard(goal)} />
        <p>Each time you work on it, draw a dot on the back. The more you did, the bigger the dot.</p>
      </div>
    </>
  )
}

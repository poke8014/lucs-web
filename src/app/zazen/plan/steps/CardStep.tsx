import CopyCard from '../../CopyCard'
import { goalCard, stepCards } from '../../lib/card'
import { CardHead } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

/** By how many there are: the goal, and one for each weekly step. */
const TITLES = [
  'Copy this onto an index card.',
  'Copy these onto two index cards.',
  'Copy these onto three index cards.',
  'Copy these onto four index cards.',
]

/** The first cards, copied by hand. Reminders: the whole plan is on the page before them. */
export function CardStep({ goal }: GoalStepProps) {
  const cards = [goalCard(goal), ...stepCards(goal)]
  return (
    <>
      <CardHead title={TITLES[cards.length - 1] ?? 'Copy these onto index cards.'} />
      <div className="space-y-6">
        <p>A few words are enough. They only have to remind you.</p>
        {/* Further apart than front and back, so each pair reads as one card. */}
        <div className="space-y-10">
          {cards.map((card, i) => (
            <CopyCard key={card.id} card={card} name={`Card ${i + 1}`} />
          ))}
        </div>
        <p className="text-pretty">Each time you do it, draw a dot. The more you did, the bigger the dot.</p>
      </div>
    </>
  )
}

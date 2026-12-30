'use client'

import { useState } from 'react'
import { stampCardFor } from '../../lib/card'
import { EXAMPLES } from '../../lib/examples'
import { updateGoal } from '../../lib/plan'
import {
  canHaveFewer,
  CELEBRATION_IDEAS,
  FEWER_STAMPS,
  halfwaySpot,
  MILESTONE_LENGTH,
  milestoneSpots,
  namedMilestones,
  resizeStampCard,
  STAMP_COUNT,
  stampCount,
  writeMilestone,
} from '../../lib/stamps'
import StampCard from '../../StampCard'
import { CardHead, Choice, LineField, LineText } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

/** One numbered line for each spot, so ten looks like ten. */
function MilestoneList({ goal, plan, update, autoFocus }: GoalStepProps & { autoFocus?: boolean }) {
  const spots = milestoneSpots(goal)
  const half = halfwaySpot(spots.length)
  const [firstBlank] = useState(() => spots.findIndex((m) => !m.trim()))
  const nextBlank = spots.findIndex((m) => !m)
  const friends = plan.company === 'friends'
  return (
    <div className="space-y-6">
      <ol className="space-y-2">
        {spots.map((text, i) => (
          <li key={i} className="grid grid-cols-[2rem_1fr] items-end gap-x-2">
            <span className="zz-spot mb-0.5" data-named={text.trim() ? '' : undefined} aria-hidden="true">
              {i + 1}
            </span>
            <LineText
              aria-label={i === half ? `Milestone ${i + 1}, halfway` : `Milestone ${i + 1}`}
              value={text}
              maxLength={MILESTONE_LENGTH}
              // Examples only where the next one goes: a column of them reads as a filled-in list.
              placeholder={i === nextBlank ? EXAMPLES.milestone : undefined}
              autoFocus={autoFocus && i === firstBlank}
              onChange={(e) => update((p) => updateGoal(p, goal.id, writeMilestone(goal, i, e.target.value)))}
            />
          </li>
        ))}
      </ol>
      {namedMilestones(goal).length < spots.length && (
        <p className="zz-note">
          {friends
            ? 'Stuck? Ask the group.'
            : 'Stuck? Leave the rest for later.'}
        </p>
      )}
      {canHaveFewer(goal) && (
        <div className="space-y-2">
          <p className="zz-label">How many stamps fit this goal?</p>
          <Choice
            label="How many stamps fit this goal?"
            options={[
              { value: 'ten', label: 'Ten' },
              { value: 'five', label: 'Five is enough' },
            ]}
            value={stampCount(goal) === STAMP_COUNT ? 'ten' : 'five'}
            onChange={(v) =>
              update((p) => updateGoal(p, goal.id, resizeStampCard(goal, v === 'ten' ? STAMP_COUNT : FEWER_STAMPS)))
            }
          />
        </div>
      )}
    </div>
  )
}

export function Milestones(props: GoalStepProps) {
  return (
    <>
      <CardHead subject={props.goal.title} title="Which milestones come in between?" />
      <MilestoneList {...props} autoFocus />
    </>
  )
}

export function CelebrationIdeas({ goal, update }: Pick<GoalStepProps, 'goal' | 'update'>) {
  return (
    <Choice
      label="Celebration ideas"
      options={CELEBRATION_IDEAS.map((idea) => ({ value: idea, label: idea }))}
      value={goal.celebration}
      onChange={(celebration) => update((p) => updateGoal(p, goal.id, { celebration }))}
    />
  )
}

/** The full form, opened from the plan page. */
export function StampsStep(props: GoalStepProps) {
  const { goal, update } = props
  return (
    <>
      <CardHead subject={goal.title} title="Which milestones lead to it?" />
      <div className="space-y-8">
        <MilestoneList {...props} />
        <div className="space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
          <LineField
            label="How would you like to celebrate a full card?"
            value={goal.celebration}
            placeholder={EXAMPLES.celebration}
            onChange={(celebration) => update((p) => updateGoal(p, goal.id, { celebration }))}
          />
          <CelebrationIdeas goal={goal} update={update} />
        </div>
      </div>
    </>
  )
}

/** The stamp card itself, copied by hand onto a card of its own. */
export function StampCardStep({ goal, plan }: GoalStepProps) {
  const card = stampCardFor(goal)
  const friends = plan.company === 'friends'
  const blanks = card.spots.some((m) => !m)
  return (
    <>
      <div className="zz-screen-only">
        <CardHead title="Copy this onto a second index card." />
        <div className="zz-subcard">
          <StampCard card={card} />
        </div>
        <section className="mt-8 space-y-3">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>{friends ? 'Reach a milestone, and a friend stamps it.' : 'Reach a milestone, and stamp it.'}</li>
            {blanks && <li>Name the blank spots later.</li>}
            <li>When it is full, celebrate.</li>
            <li>Take a photo of this card too.</li>
          </ul>
          <p className="pt-1 font-bold">Done. You can close this page.</p>
          <button type="button" className="zz-btn zz-btn-small" onClick={() => window.print()}>
            Print it instead
          </button>
        </section>
      </div>
      <div className="zz-print-only" aria-hidden="true">
        <div className="zz-print-grid">
          <div className="zz-print-card">
            <StampCard card={card} print />
          </div>
        </div>
      </div>
    </>
  )
}

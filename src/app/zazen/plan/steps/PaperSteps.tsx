'use client'

import { StampSpots } from '../../CardFace'
import { formatLong } from '../../lib/dates'
import { EXAMPLES } from '../../lib/examples'
import { updateGoal } from '../../lib/plan'
import { CELEBRATION_IDEAS, keptWeekSpots, OPEN_SPOTS, weeksUntil } from '../../lib/stamps'
import { Choice, CardHead, LineField, StringList } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

// ---------- stamp card ----------

function StampFields({ goal, update, today }: GoalStepProps) {
  const weeks = keptWeekSpots(goal)
  const start = goal.firstTime?.date ?? today
  const available = goal.target ? weeksUntil(start, goal.target.due) : null
  const tight = available !== null && weeks > available
  return (
    <>
      <StringList
        label="Step"
        items={goal.stampSteps ?? []}
        max={OPEN_SPOTS}
        placeholder={EXAMPLES.step}
        onChange={(stampSteps) => update((p) => updateGoal(p, goal.id, { stampSteps }))}
      />
      {weeks > 0 && (
        <p className="zz-note">
          {weeks === 1 ? 'The last spot is' : `The other ${weeks} spots are`} for weeks you kept your
          habits. Rough-day versions count.
        </p>
      )}
      {tight && goal.target && (
        <p className="zz-note zz-note-warn">
          There {available === 1 ? 'is 1 full week' : `are ${available} full weeks`} until{' '}
          {formatLong(goal.target.due)}, so {weeks} kept weeks won&rsquo;t fit. Name a few more steps,
          or let the card run past that date.
        </p>
      )}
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

/** The stamp card without the celebration, which gets its own card in the paper run. */
export function StampSteps(props: GoalStepProps) {
  return (
    <>
      <CardHead
        subject={props.goal.title}
        title="Which one-time steps will move this forward?"
        lede="Things you do once and can point to when they are done. Your card has ten spots, and each of these earns a stamp. Friends stamp it when you meet."
      />
      <div className="space-y-2">
        <StampFields {...props} />
      </div>
    </>
  )
}

export function StampsStep(props: GoalStepProps) {
  const { goal, update } = props
  return (
    <>
      <CardHead
        subject={goal.title}
        title="What will earn you a stamp?"
        lede="Your card has ten spots, like the one from a coffee shop. Stamp it yourself or ask a friend to. A full card means it is time to celebrate."
      />
      <div className="space-y-8">
        <div className="space-y-2">
          <StampSpots filled={1} />
          <p className="zz-hint">Stamp 1 is for writing your card.</p>
        </div>

        <div className="space-y-2">
          <p className="zz-label">Which one-time steps will move this goal forward?</p>
          <p className="zz-hint">
            Things you do once and can point to when they are done. If one would take more than a couple of
            weeks, what is the first piece of it?
          </p>
          <StampFields {...props} />
        </div>

        <div className="space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
          <LineField
            label="How would you like to celebrate a full card?"
            hint="Reach your goal or a big milestone sooner? Celebrate then. A first idea is enough, on your own or with others."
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

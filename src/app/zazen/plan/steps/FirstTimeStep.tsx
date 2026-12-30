'use client'

import { useState } from 'react'
import { addDays } from '../../lib/dates'
import { EXAMPLES } from '../../lib/examples'
import { setFirstTime, updateGoal } from '../../lib/plan'
import { QUESTIONS } from '../../lib/questions'
import type { FirstTime } from '../../lib/types'
import { CardHead, Choice, Field, LineField } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

export function FirstTimeFields({ goal, today, update }: GoalStepProps) {
  const first = goal.firstTime
  const tomorrow = addDays(today, 1)
  const [other, setOther] = useState(false)
  const day = other ? 'other' : !first ? undefined : first.date === today ? 'today' : first.date === tomorrow ? 'tomorrow' : 'other'
  const set = (next: FirstTime | undefined) => update((p) => setFirstTime(p, goal.id, next))

  return (
    <div className="space-y-5">
      <Choice
        label={QUESTIONS.first}
        options={[
          { value: 'today', label: 'Today' },
          { value: 'tomorrow', label: 'Tomorrow' },
          { value: 'other', label: 'Another day' },
        ]}
        value={day}
        onChange={(v) => {
          setOther(v === 'other')
          if (v !== 'other') set({ date: v === 'today' ? today : tomorrow })
          else if (day !== 'other') set(undefined)
        }}
      />
      {day === 'other' && (
        <Field label="Which day?" htmlFor="zz-first-day">
          <input
            id="zz-first-day"
            type="date"
            className="zz-small-input block"
            min={today}
            value={first?.date ?? ''}
            onChange={(e) => set(e.target.value ? { date: e.target.value } : undefined)}
          />
        </Field>
      )}
    </div>
  )
}

export function WitnessLine({
  goal,
  update,
  autoFocus,
}: Pick<GoalStepProps, 'goal' | 'update'> & { autoFocus?: boolean }) {
  return (
    <LineField
      label="I am showing my card to"
      value={goal.witness}
      placeholder={EXAMPLES.witness}
      maxLength={80}
      autoFocus={autoFocus}
      onChange={(witness) => update((p) => updateGoal(p, goal.id, { witness }))}
    />
  )
}

/** The full form, opened from the deck. */
export function FirstTimeStep(props: GoalStepProps) {
  return (
    <>
      <CardHead subject={props.goal.title} title={QUESTIONS.first} />
      <div className="space-y-8">
        <FirstTimeFields {...props} />
        <div className="space-y-1">
          <WitnessLine {...props} />
          <p className="zz-hint">Optional. They ask you each week how it is going.</p>
        </div>
      </div>
    </>
  )
}

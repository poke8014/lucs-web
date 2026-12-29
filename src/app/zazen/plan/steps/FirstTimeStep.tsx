'use client'

import { useState } from 'react'
import { addDays } from '../../lib/dates'
import { EXAMPLES } from '../../lib/examples'
import { setFirstTime, updateGoal } from '../../lib/plan'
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
        label="When is the first time?"
        options={[
          { value: 'today', label: 'Today' },
          { value: 'tomorrow', label: 'Tomorrow' },
          { value: 'other', label: 'Another day' },
        ]}
        value={day}
        onChange={(v) => {
          setOther(v === 'other')
          if (v !== 'other') set({ ...first, date: v === 'today' ? today : tomorrow })
          else if (day !== 'other') set(undefined)
        }}
      />
      {day && (
        <div className="flex flex-wrap gap-5">
          {day === 'other' && (
            <Field label="Which day?" htmlFor="zz-first-day">
              <input
                id="zz-first-day"
                type="date"
                className="zz-small-input block"
                min={today}
                value={first?.date ?? ''}
                onChange={(e) => set(e.target.value ? { ...first, date: e.target.value } : undefined)}
              />
            </Field>
          )}
          {first && (
            <Field label="What time?" htmlFor="zz-first-time">
              <input
                id="zz-first-time"
                type="time"
                className="zz-small-input block"
                value={first.time ?? ''}
                onChange={(e) => set({ ...first, time: e.target.value || undefined })}
              />
            </Field>
          )}
        </div>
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

/** The full form, opened from the plan page. */
export function FirstTimeStep(props: GoalStepProps) {
  return (
    <>
      <CardHead
        subject={props.goal.title}
        title="When is the first time?"
        lede="Your 13 weeks start with it. An exact time makes it easier to keep."
      />
      <div className="space-y-8">
        <FirstTimeFields {...props} />
        <div className="space-y-1">
          <WitnessLine {...props} />
          <p className="zz-hint">Optional: someone who will ask you how it is going, once a week.</p>
        </div>
      </div>
    </>
  )
}

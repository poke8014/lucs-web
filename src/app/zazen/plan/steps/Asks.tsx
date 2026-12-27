'use client'

import { useId, type ReactNode } from 'react'
import type { AskId } from '../../lib/asks'
import { formatLong } from '../../lib/dates'
import { EXAMPLES } from '../../lib/examples'
import { activeHabits, defaultTargetDue, newHabit, newId, updateGoal, updateHabit } from '../../lib/plan'
import { describeHabit } from '../../lib/rules'
import type { Goal, Target } from '../../lib/types'
import { CardHead, LineArea, LineInput, LineText, NumberPad, type Examples } from '../../ui'
import type { GoalStepProps } from '../stepTypes'
import { ConfidenceCheck, parseAmount } from './BuildSteps'
import { CelebrationIdeas, ShareCards, StampSteps, WriteCards } from './PaperSteps'

export interface AskProps extends GoalStepProps {
  ask: AskId
  onNext: () => void
}

/** A card with one question and one place to answer. Enter moves on. */
function Question({
  subject,
  title,
  lede,
  optional,
  value,
  onChange,
  onNext,
  placeholder,
  long,
  paired,
  maxLength = 280,
  children,
}: {
  subject: ReactNode
  title: string
  lede?: ReactNode
  /** A follow-up: fine to pass over. */
  optional?: boolean
  value: string | undefined
  onChange: (v: string) => void
  onNext: () => void
  placeholder?: Examples
  long?: boolean
  /** The field below belongs with this one, so their examples change together. */
  paired?: boolean
  maxLength?: number
  children?: ReactNode
}) {
  const id = useId()
  const field = {
    id,
    value: value ?? '',
    placeholder,
    maxLength,
    autoFocus: true,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  }
  const Line = paired ? LineInput : LineText
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onNext()
      }}
    >
      <CardHead subject={subject} title={<label htmlFor={id}>{title}</label>} lede={lede} />
      <div className="space-y-4" data-examples-together={paired ? '' : undefined}>
        {long ? <LineArea {...field} /> : <Line {...field} />}
        {optional && <PassHint />}
        {children}
      </div>
    </form>
  )
}

function PassHint() {
  return <p className="zz-hint">Nothing comes to mind? Leave it blank and move on.</p>
}

/** One question at a time, for the steps that have follow-ups. See lib/asks.ts. */
export default function AskCard(props: AskProps) {
  const { ask, goal, plan, update, onNext } = props
  const set = (patch: Partial<Goal>) => update((p) => updateGoal(p, goal.id, patch))

  switch (ask) {
    // ---------- why ----------
    case 'why':
    case 'deeper': {
      const i = ask === 'why' ? 0 : 1
      const write = (v: string) => {
        const why = Array.from({ length: Math.max(goal.why.length, i + 1) }, (_, j) => goal.why[j] ?? '')
        why[i] = v
        while (why.length && !why[why.length - 1].trim()) why.pop()
        set({ why })
      }
      return ask === 'why' ? (
        <Question
          subject={goal.title}
          title="Why do you want this?"
          lede="Your own reason, in your own words."
          value={goal.why[0]}
          placeholder={EXAMPLES.why}
          long
          onChange={write}
          onNext={onNext}
        />
      ) : (
        <Question
          subject={goal.why[0]}
          title="And why does that matter to you?"
          optional
          value={goal.why[1]}
          placeholder={EXAMPLES.deeper}
          long
          onChange={write}
          onNext={onNext}
        />
      )
    }
    case 'picture':
      return (
        <Question
          subject={goal.title}
          title="Picture it done. What is different?"
          lede="Something you could see or do that you can't today."
          optional
          value={goal.endResult}
          placeholder={EXAMPLES.picture}
          long
          onChange={(endResult) => set({ endResult })}
          onNext={onNext}
        />
      )
    case 'feeling':
      return (
        <Question
          subject={goal.title}
          title="How do you hope to feel when you get there?"
          optional
          value={goal.feeling}
          placeholder={EXAMPLES.feeling}
          onChange={(feeling) => set({ feeling })}
          onNext={onNext}
        />
      )

    // ---------- 90-day target ----------
    case 'target':
    case 'number':
    case 'date': {
      const target: Target = goal.target ?? { text: '', due: defaultTargetDue(plan) }
      const setTarget = (patch: Partial<Target>) => set({ target: { ...target, ...patch } })
      if (ask === 'target') {
        return (
          <Question
            subject={goal.title}
            title="Where will this be in 90 days?"
            lede={`That is ${formatLong(target.due)}. Make it something you can check.`}
            value={target.text}
            placeholder={EXAMPLES.target}
            onChange={(text) => setTarget({ text })}
            onNext={onNext}
          />
        )
      }
      if (ask === 'number') {
        return (
          <Question
            subject={target.text}
            title="What number would show you got there?"
            optional
            value={target.amount === undefined ? '' : String(target.amount)}
            placeholder={EXAMPLES.number}
            maxLength={12}
            paired
            onChange={(v) => {
              // Anything that isn't a number yet is ignored rather than wiping what is there.
              const amount = parseAmount(v)
              if (amount !== undefined || !v.trim()) setTarget({ amount })
            }}
            onNext={onNext}
          >
            <label className="flex items-end gap-3">
              <span className="zz-label shrink-0 pb-1.5">Of what?</span>
              <LineInput
                value={target.unit ?? ''}
                placeholder={EXAMPLES.unit}
                maxLength={16}
                onChange={(e) => setTarget({ unit: e.target.value || undefined })}
              />
            </label>
          </Question>
        )
      }
      return (
        <DateQuestion
          subject={target.text}
          value={target.due}
          min={plan.startDate}
          onChange={(due) => setTarget({ due })}
          onNext={onNext}
        />
      )
    }

    // ---------- weekly habit ----------
    case 'action':
    case 'times':
    case 'cue':
    case 'sure':
      return <HabitAsk {...props} />

    // ---------- pre-mortem ----------
    case 'risk':
    case 'response': {
      const [first, ...others] = goal.premortem
      if (ask === 'risk' || !first) {
        return (
          <Question
            subject={goal.title}
            title="Imagine this didn't work out. What got in the way?"
            lede="Name the likeliest thing, so you can plan around it."
            optional
            value={first?.failure}
            placeholder={EXAMPLES.risk}
            maxLength={200}
            onChange={(failure) => {
              const entry = { ...(first ?? { id: newId() }), failure }
              set({ premortem: failure.trim() || entry.ifThen ? [entry, ...others] : others })
            }}
            onNext={onNext}
          />
        )
      }
      return (
        <Question
          subject={first.failure}
          title="If that happens, what will you do?"
          optional
          value={first.ifThen}
          placeholder={EXAMPLES.response}
          maxLength={200}
          onChange={(ifThen) => set({ premortem: [{ ...first, ifThen }, ...others] })}
          onNext={onNext}
        />
      )
    }

    // ---------- stamp card ----------
    case 'steps':
      return <StampSteps {...props} />
    case 'celebrate':
      return (
        <Question
          subject={goal.title}
          title="How would you like to celebrate a full card?"
          lede="A first idea is enough. Settle it with your group when you meet."
          value={goal.celebration}
          placeholder={EXAMPLES.celebration}
          onChange={(celebration) => set({ celebration })}
          onNext={onNext}
        >
          <CelebrationIdeas goal={goal} update={update} />
        </Question>
      )

    // ---------- cards ----------
    case 'write':
      return <WriteCards goal={goal} plan={plan} />
    case 'share':
      return <ShareCards goal={goal} />
  }
}

function DateQuestion({
  subject,
  value,
  min,
  onChange,
  onNext,
}: {
  subject: string
  value: string
  min: string
  onChange: (v: string) => void
  onNext: () => void
}) {
  const id = useId()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onNext()
      }}
    >
      <CardHead
        subject={subject}
        title={<label htmlFor={id}>Which day is that, exactly?</label>}
        lede="You mentioned a date. Your check-ins count toward this one."
      />
      <input
        id={id}
        type="date"
        className="zz-small-input"
        value={value}
        min={min}
        onChange={(e) => e.target.value && onChange(e.target.value)}
      />
    </form>
  )
}

/** The walkthrough sets up one habit. More can be added from the plan page. */
function HabitAsk({ ask, goal, update, onNext }: AskProps) {
  const habit = activeHabits(goal)[0]
  if (ask === 'action' || !habit) {
    return (
      <Question
        subject={goal.title}
        title="What is one thing you will do each week?"
        lede="Something fully in your control. If you already know when, or how often, say so."
        value={habit?.action}
        placeholder={EXAMPLES.habit}
        onChange={(action) =>
          update((p) =>
            habit
              ? updateHabit(p, goal.id, habit.id, { action })
              : updateGoal(p, goal.id, { habits: [...goal.habits, newHabit(action)] }),
          )
        }
        onNext={onNext}
      />
    )
  }
  if (ask === 'times') {
    return (
      <>
        <CardHead subject={habit.action} title="How many times a week?" lede="Fewer than you think is a good start." />
        <NumberPad
          from={1}
          to={7}
          label="Times a week"
          value={habit.perWeek}
          onChange={(perWeek) => update((p) => updateHabit(p, goal.id, habit.id, { perWeek }))}
        />
      </>
    )
  }
  if (ask === 'cue') {
    return (
      <Question
        subject={habit.action}
        title="When and where will you do it?"
        lede="Tie it to something that already happens."
        optional
        value={habit.cue}
        placeholder={EXAMPLES.cue}
        onChange={(cue) => update((p) => updateHabit(p, goal.id, habit.id, { cue: cue || undefined }))}
        onNext={onNext}
      />
    )
  }
  return (
    <>
      <CardHead
        subject={describeHabit(habit)}
        title="How sure are you that you will do this every week?"
        lede="Think of your calendar, money and energy right now."
      />
      <ConfidenceCheck goal={goal} habit={habit} update={update} label="How sure you are" />
    </>
  )
}

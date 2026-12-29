'use client'

import { useId, type ReactNode } from 'react'
import { needsCue, weeklySteps, type AskId } from '../../lib/asks'
import { readFrequency } from '../../lib/clarity'
import { formatLong } from '../../lib/dates'
import { EXAMPLES } from '../../lib/examples'
import {
  activeHabits,
  DEFAULT_PER_WEEK,
  defaultTargetDue,
  newHabit,
  newId,
  updateGoal,
  updateHabit,
} from '../../lib/plan'
import { describeHabit } from '../../lib/rules'
import type { Goal, Habit, Target } from '../../lib/types'
import { CardHead, LineArea, LineField, LineText, NumberPad, type Examples } from '../../ui'
import type { GoalStepProps } from '../stepTypes'
import { ConfidenceCheck } from './BuildSteps'
import { CelebrationIdeas, ShareCards, StampSteps, WriteCards } from './PaperSteps'
import { IdentityLines } from './WhySteps'

export interface AskProps extends GoalStepProps {
  ask: AskId
}

/** A card with one question and one place to answer. */
function Question({
  subject,
  title,
  lede,
  optional,
  value,
  onChange,
  placeholder,
  long,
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
  placeholder?: Examples
  long?: boolean
  maxLength?: number
  children?: ReactNode
}) {
  const id = useId()
  const Line = long ? LineArea : LineText
  return (
    <>
      <CardHead subject={subject} title={<label htmlFor={id}>{title}</label>} lede={lede} />
      <div className="space-y-4">
        <Line
          id={id}
          value={value ?? ''}
          placeholder={placeholder}
          maxLength={maxLength}
          autoFocus
          onChange={(e) => onChange(e.target.value)}
        />
        {optional && <PassHint />}
        {children}
      </div>
    </>
  )
}

function PassHint() {
  return <p className="zz-hint">Nothing comes to mind? Leave it blank and move on.</p>
}

/** One question at a time, for the steps that have follow-ups. See lib/asks.ts. */
export default function AskCard(props: AskProps) {
  const { ask, goal, plan, update } = props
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
        />
      )
    }

    // ---------- 90-day target ----------
    case 'target':
    case 'date': {
      const target: Target = goal.target ?? { text: '', due: defaultTargetDue(plan) }
      const setTarget = (patch: Partial<Target>) => set({ target: { ...target, ...patch } })
      return ask === 'target' ? (
        <Question
          subject={goal.title}
          title="Where will this be in 90 days?"
          lede={`That is ${formatLong(target.due)}. If your goal has a number, use it. If not, name something you could show a friend.`}
          value={target.text}
          placeholder={EXAMPLES.target}
          onChange={(text) => setTarget({ text })}
        />
      ) : (
        <DateQuestion
          subject={target.text}
          value={target.due}
          min={plan.startDate}
          onChange={(due) => setTarget({ due })}
        />
      )
    }

    // ---------- weekly steps ----------
    case 'action':
      return <WeeklySteps {...props} />
    case 'cue':
    case 'sure':
      // With no step written there is nothing to ask about it yet.
      if (weeklySteps(goal).length === 0) return <WeeklySteps {...props} />
      return ask === 'cue' ? <WhenAndWhere {...props} /> : <HowSure {...props} />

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
        />
      )
    }

    // ---------- once it is done ----------
    case 'picture':
      return (
        <Question
          subject={goal.title}
          title="Now picture it done. What is different?"
          lede="Something you could see or do that you can't today."
          optional
          value={goal.endResult}
          placeholder={EXAMPLES.picture}
          long
          onChange={(endResult) => set({ endResult })}
        />
      )
    case 'feeling':
      return (
        <Question
          subject={goal.title}
          title="How do you feel, now that you are there?"
          optional
          value={goal.feeling}
          placeholder={EXAMPLES.feeling}
          onChange={(feeling) => set({ feeling })}
        />
      )
    case 'who':
      return (
        <>
          <CardHead
            subject={goal.title}
            title="Who have you become by then?"
            lede="Picture an ordinary day. Often it is things you already do, just treated differently."
          />
          <div className="space-y-4">
            <IdentityLines goal={goal} update={update} autoFocus />
            <PassHint />
          </div>
        </>
      )

    // ---------- stamp card ----------
    case 'steps':
      return <StampSteps {...props} />
    case 'celebrate':
      return (
        <Question
          subject={goal.title}
          title="How would you like to celebrate a full card?"
          lede="A first idea is enough. On your own or with others."
          value={goal.celebration}
          placeholder={EXAMPLES.celebration}
          onChange={(celebration) => set({ celebration })}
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
}: {
  subject: string
  value: string
  min: string
  onChange: (v: string) => void
}) {
  const id = useId()
  return (
    <>
      <CardHead
        subject={subject}
        title={<label htmlFor={id}>Which day is that, exactly?</label>}
        lede="You mentioned a date. The plan counts toward this one."
      />
      <input
        id={id}
        type="date"
        className="zz-small-input"
        value={value}
        min={min}
        onChange={(e) => e.target.value && onChange(e.target.value)}
      />
    </>
  )
}

const MAX_STEPS = 3

/** What makes a step one you can follow, in the order the letters spell. */
function SmartGuide({ due }: { due: string }) {
  const parts = [
    ['Specific', 'one clear action'],
    ['Measurable', 'you can tell if you did it'],
    ['Achievable', 'it fits the weeks you have now'],
    ['Relevant', 'it leads to your 90-day target'],
    ['Time-bound', `every week until ${due}`],
  ]
  return (
    <dl className="zz-smart">
      {parts.map(([name, meaning]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{meaning}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The steps, each with how often right under it, so the two can't disagree. */
function WeeklySteps({ goal, plan, update }: AskProps) {
  const id = useId()
  const steps = activeHabits(goal)
  // The first line is there before anything is written. It becomes a step with its first letter or tap.
  const rows: (Habit | undefined)[] = steps.length > 0 ? steps : [undefined]
  const many = rows.length > 1

  const write = (step: Habit | undefined, patch: Partial<Habit>) =>
    update((p) =>
      step
        ? updateHabit(p, goal.id, step.id, patch)
        : updateGoal(p, goal.id, { habits: [...goal.habits, { ...newHabit(), ...patch }] }),
    )
  // "Twice a week" in the words sets the number. A number tapped afterwards stays.
  const writeAction = (step: Habit | undefined, action: string) => {
    const said = readFrequency(action)?.perWeek
    const before = readFrequency(step?.action ?? '')?.perWeek
    write(step, said !== undefined && said !== before ? { action, perWeek: said } : { action })
  }

  return (
    <>
      <CardHead
        subject={goal.target?.text || goal.title}
        title={many ? 'Which steps will you take each week?' : 'What is one step you will take each week?'}
        lede={many ? 'Things you can repeat. Make each one SMART.' : 'Something you can repeat. Make it SMART.'}
      />
      <SmartGuide due={formatLong(goal.target?.due ?? defaultTargetDue(plan))} />
      <ul className="mt-6 space-y-7">
        {rows.map((step, i) => (
          <li key={i} className="space-y-4">
            <div className="space-y-1">
              <label className="zz-label" htmlFor={`${id}-${i}`}>
                {many ? `Step ${i + 1}` : 'Your step'}
              </label>
              <div className="flex items-end gap-2">
                <LineText
                  id={`${id}-${i}`}
                  value={step?.action ?? ''}
                  // One short example for the later ones: the box is as tall as its longest.
                  placeholder={i === 0 ? EXAMPLES.habit : 'Stretch for five minutes'}
                  maxLength={280}
                  autoFocus
                  onChange={(e) => writeAction(step, e.target.value)}
                />
                {step && many && (
                  <button
                    type="button"
                    className="zz-x"
                    aria-label={`Remove step ${i + 1}`}
                    onClick={() =>
                      update((p) => updateGoal(p, goal.id, { habits: goal.habits.filter((h) => h.id !== step.id) }))
                    }
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <p className="zz-label">How many times a week?</p>
              <NumberPad
                from={1}
                to={7}
                label={many ? `Times a week for step ${i + 1}` : 'Times a week'}
                value={step?.perWeek ?? DEFAULT_PER_WEEK}
                onChange={(perWeek) => write(step, { perWeek })}
              />
              {i === 0 && <p className="zz-hint">Fewer than you think is a good start.</p>}
            </div>
          </li>
        ))}
      </ul>
      {rows.length < MAX_STEPS && (
        <button
          type="button"
          className="zz-btn zz-btn-small mt-6"
          disabled={!rows[rows.length - 1]?.action.trim()}
          onClick={() => update((p) => updateGoal(p, goal.id, { habits: [...goal.habits, newHabit()] }))}
        >
          Add another step
        </button>
      )}
    </>
  )
}

function WhenAndWhere({ goal, update }: AskProps) {
  const steps = weeklySteps(goal)
  const open = steps.some(needsCue) ? steps.filter(needsCue) : steps
  const lede = 'Tie it to something that already happens.'
  const write = (step: Habit, cue: string) =>
    update((p) => updateHabit(p, goal.id, step.id, { cue: cue || undefined }))
  if (open.length === 1) {
    return (
      <Question
        subject={open[0].action}
        title="When and where will you do it?"
        lede={lede}
        optional
        value={open[0].cue}
        placeholder={EXAMPLES.cue}
        onChange={(cue) => write(open[0], cue)}
      />
    )
  }
  return (
    <>
      <CardHead subject={goal.title} title="When and where will you do each one?" lede={lede} />
      <div className="space-y-6">
        {open.map((step, i) => (
          <LineField
            key={step.id}
            label={step.action}
            value={step.cue}
            placeholder={EXAMPLES.cue}
            autoFocus={i === 0}
            onChange={(cue) => write(step, cue)}
          />
        ))}
        <PassHint />
      </div>
    </>
  )
}

function HowSure({ goal, update }: AskProps) {
  const steps = weeklySteps(goal)
  const lede = 'Think of your calendar, money and energy right now.'
  if (steps.length === 1) {
    return (
      <>
        <CardHead
          subject={describeHabit(steps[0])}
          title="How sure are you that you will do this every week?"
          lede={lede}
        />
        <ConfidenceCheck goal={goal} habit={steps[0]} update={update} label="How sure you are" />
      </>
    )
  }
  return (
    <>
      <CardHead subject={goal.title} title="How sure are you that you will do each of these every week?" lede={lede} />
      <ul className="space-y-7">
        {steps.map((step) => (
          <li key={step.id} className="space-y-2">
            <p className="zz-hand text-xl leading-snug">{describeHabit(step)}</p>
            <ConfidenceCheck goal={goal} habit={step} update={update} label={`How sure you are about: ${step.action}`} />
          </li>
        ))}
      </ul>
    </>
  )
}

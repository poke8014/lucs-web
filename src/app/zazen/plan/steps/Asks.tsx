'use client'

import { useId, type ReactNode } from 'react'
import { weeklySteps, type AskId } from '../../lib/asks'
import { isAboutFear, readFrequency, saysHowMuch } from '../../lib/clarity'
import { COMMON_RISKS } from '../../lib/card'
import { EXAMPLES } from '../../lib/examples'
import { idealLines, pillarFor } from '../../lib/ideal'
import {
  activeHabits,
  DEFAULT_PER_WEEK,
  newHabit,
  newId,
  newTarget,
  updateGoal,
  updateHabit,
} from '../../lib/plan'
import { halfwaySpot, MILESTONE_LENGTH, milestoneSpots, stampCount, writeMilestone } from '../../lib/stamps'
import { TIPS } from '../../lib/tips'
import type { Goal, Habit, PremortemEntry, Target } from '../../lib/types'
import IdealAndToday from '../../IdealAndToday'
import { CardHead, Choice, cx, LineArea, LineField, LineText, NumberPad, type Examples, WhyTip } from '../../ui'
import type { GoalStepProps } from '../stepTypes'
import { FirstTimeFields, WitnessLine } from './FirstTimeStep'
import { CelebrationIdeas, Milestones } from './StampSteps'
import { IdentityLines } from './WhySteps'

export interface AskProps extends GoalStepProps {
  ask: AskId
}

/** A card with one question and one place to answer. */
function Question({
  subject,
  title,
  optional,
  tip,
  value,
  onChange,
  placeholder,
  long,
  maxLength = 280,
  children,
}: {
  subject: ReactNode
  title: string
  /** A follow-up: fine to pass over. */
  optional?: boolean
  /** The question whose psychology to explain. Only for follow-ups. */
  tip?: AskId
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
      <CardHead subject={subject} title={<label htmlFor={id}>{title}</label>} />
      <div className="space-y-4">
        <Line
          id={id}
          value={value ?? ''}
          placeholder={placeholder}
          maxLength={maxLength}
          autoFocus
          onChange={(e) => onChange(e.target.value)}
        />
        {children}
        {optional && <PassHint />}
        {tip && <Tip ask={tip} />}
      </div>
    </>
  )
}

function Tip({ ask }: { ask: AskId }) {
  const tip = TIPS[ask]
  return tip ? <WhyTip {...tip} /> : null
}

function PassHint() {
  return <p className="zz-hint">Optional</p>
}

/** One question at a time, for the steps that have follow-ups. See lib/asks.ts. */
export default function AskCard(props: AskProps) {
  const { ask, goal, plan, today, update } = props
  const set = (patch: Partial<Goal>) => update((p) => updateGoal(p, goal.id, patch))

  switch (ask) {
    // ---------- why ----------
    case 'instead':
      return (
        <Question
          subject={goal.title}
          title="What will you do instead?"
          optional
          tip={ask}
          value={goal.instead}
          placeholder={EXAMPLES.instead}
          onChange={(instead) => set({ instead })}
        />
      )
    case 'why':
    case 'deeper': {
      const i = ask === 'why' ? 0 : 1
      const write = (v: string) => {
        const why = Array.from({ length: Math.max(goal.why.length, i + 1) }, (_, j) => goal.why[j] ?? '')
        why[i] = v
        while (why.length && !why[why.length - 1].trim()) why.pop()
        set({ why })
      }
      const ideal = idealLines(pillarFor(plan, goal.area))
      return ask === 'why' ? (
        <Question
          subject={goal.title}
          title="Why does it matter to you?"
          value={goal.why[0]}
          placeholder={EXAMPLES.why}
          long
          onChange={write}
        >
          {ideal.length > 0 && (
            <p className="zz-note">
              <IdealAndToday pillar={{ ideal }} />
            </p>
          )}
        </Question>
      ) : (
        <Question
          subject={goal.why[0]}
          title="And why does that matter?"
          optional
          tip={ask}
          value={goal.why[1]}
          placeholder={EXAMPLES.deeper}
          long
          onChange={write}
        />
      )
    }

    // ---------- the target ----------
    case 'target':
    case 'proof': {
      const target: Target = goal.target ?? newTarget(goal, today)
      const setTarget = (patch: Partial<Target>) => set({ target: { ...target, ...patch } })
      if (ask === 'proof' && target.text.trim()) {
        return (
          <Question
            subject={target.text}
            title="What could you show a friend that day?"
            optional
            tip={ask}
            value={target.proof}
            placeholder={EXAMPLES.check}
            onChange={(proof) => setTarget({ proof })}
          />
        )
      }
      return (
        <Question
          subject={goal.title}
          title="What will be true 13 weeks from now?"
          value={target.text}
          placeholder={EXAMPLES.target}
          onChange={(text) => setTarget({ text })}
        >
          <div className="space-y-2 pt-2">
            <p className="zz-label">Would a friend be able to tell if you got there?</p>
            <Choice
              label="Would a friend be able to tell if you got there?"
              options={[
                { value: 'yes', label: 'Yes, easily' },
                { value: 'no', label: 'Not really' },
              ]}
              value={target.checkable === undefined ? undefined : target.checkable ? 'yes' : 'no'}
              onChange={(v) => setTarget({ checkable: v === 'yes' })}
            />
          </div>
        </Question>
      )
    }

    // ---------- weekly steps ----------
    case 'action':
      return <WeeklySteps {...props} />
    case 'cue':
      // With no step written there is nothing to ask about it yet.
      return weeklySteps(goal).length === 0 ? <WeeklySteps {...props} /> : <WhenAndWhere {...props} />

    // ---------- once it is done ----------
    case 'picture':
      return (
        <Question
          subject={goal.title}
          title="Picture it done. What is different?"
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
          <CardHead subject={goal.title} title="Who have you become by then?" />
          <div className="space-y-4">
            <IdentityLines goal={goal} update={update} autoFocus />
            <PassHint />
          </div>
        </>
      )

    // ---------- pre-mortem ----------
    case 'risk':
    case 'response': {
      const [first, ...others] = goal.premortem
      if (ask === 'risk' || !first) {
        return (
          <Question
            subject={goal.title}
            title="What will most likely get in the way?"
            optional
            value={first?.failure}
            placeholder={EXAMPLES.risk}
            maxLength={200}
            onChange={(failure) => {
              const entry = { ...(first ?? { id: newId() }), failure }
              set({ premortem: failure.trim() || entry.ifThen ? [entry, ...others] : others })
            }}
          >
            {plan.lookAhead?.obstacle?.trim() && (
              <p className="zz-note">
                What you saw coming for {plan.year}:{' '}
                <span className="zz-hand text-lg">{plan.lookAhead.obstacle}</span>
              </p>
            )}
            <Choice
              label="Common reasons"
              options={COMMON_RISKS.map((risk) => ({ value: risk, label: risk }))}
              value={first?.failure}
              onChange={(failure) => set({ premortem: [{ ...(first ?? { id: newId() }), failure }, ...others] })}
            />
          </Question>
        )
      }
      if (isAboutFear(first.failure)) {
        return <FearCard risk={first} onChange={(patch) => set({ premortem: [{ ...first, ...patch }, ...others] })} />
      }
      return (
        <Question
          subject={first.failure}
          title="If that happens, how will you get back to it?"
          optional
          tip={ask}
          value={first.ifThen}
          placeholder={EXAMPLES.response}
          maxLength={200}
          onChange={(ifThen) => set({ premortem: [{ ...first, ifThen }, ...others] })}
        />
      )
    }

    // ---------- the first time ----------
    case 'first':
      return (
        <>
          <CardHead subject={goal.title} title="When is the first time?" />
          <FirstTimeFields {...props} />
        </>
      )
    case 'witness':
      return (
        <>
          <CardHead subject={goal.title} title="Who will ask you each week how it is going?" />
          <div className="space-y-4">
            <WitnessLine {...props} autoFocus />
            <PassHint />
          </div>
        </>
      )

    // ---------- stamp card ----------
    case 'first_milestone':
    case 'halfway': {
      const first = ask === 'first_milestone'
      const spot = first ? 0 : halfwaySpot(stampCount(goal))
      return (
        <Question
          subject={goal.title}
          title={first ? 'What is the first milestone?' : 'How will you know you are halfway?'}
          optional
          value={milestoneSpots(goal)[spot]}
          placeholder={first ? EXAMPLES.firstMilestone : EXAMPLES.halfway}
          maxLength={MILESTONE_LENGTH}
          onChange={(text) => set(writeMilestone(goal, spot, text))}
        />
      )
    }
    case 'milestones':
      return <Milestones {...props} />
    case 'celebrate':
      return (
        <Question
          subject={goal.title}
          title="How would you like to celebrate a full card?"
          value={goal.celebration}
          placeholder={EXAMPLES.celebration}
          onChange={(celebration) => set({ celebration })}
        >
          <CelebrationIdeas goal={goal} update={update} />
        </Question>
      )
  }
}

/**
 * The way back from something that scares them. Whether there is danger in it
 * decides what to do next, so that is a tap before the line to write on.
 */
function FearCard({ risk, onChange }: { risk: PremortemEntry; onChange: (patch: Partial<PremortemEntry>) => void }) {
  const title = 'The fear is real. Is the danger?'
  const { danger, ifThen } = risk
  return (
    <>
      <CardHead subject={risk.failure} title={title} />
      <div className="space-y-6">
        <Choice
          label={title}
          options={[
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No, it is only uncomfortable' },
          ]}
          value={danger === undefined ? undefined : danger ? 'yes' : 'no'}
          onChange={(v) => onChange({ danger: v === 'yes' })}
        />
        {(danger !== undefined || ifThen?.trim()) && (
          <LineField
            label={danger ? 'What would make it safe?' : 'What is the smallest step you could take anyway?'}
            value={ifThen}
            placeholder={danger ? EXAMPLES.safe : EXAMPLES.anyway}
            maxLength={200}
            onChange={(text) => onChange({ ifThen: text })}
          />
        )}
        <PassHint />
        {TIPS.fear && <WhyTip {...TIPS.fear} />}
      </div>
    </>
  )
}

const MAX_STEPS = 3

/** The steps, each with how often right under it, so the two can't disagree. */
function WeeklySteps({ goal, update }: AskProps) {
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
  const writeWords = (step: Habit | undefined, field: 'action' | 'cue', words: string) => {
    const said = readFrequency(words)?.perWeek
    const before = readFrequency(step?.[field] ?? '')?.perWeek
    write(step, { [field]: words, ...(said !== undefined && said !== before ? { perWeek: said } : {}) })
  }

  return (
    <>
      <CardHead subject={goal.target?.text || goal.title} title="When, where and what will you do?" />
      <ul className="mt-6 space-y-7">
        {rows.map((step, i) => (
          <li key={i} className="space-y-4">
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="zz-label" htmlFor={`${id}-${i}-when`}>
                  When
                </label>
                <LineText
                  id={`${id}-${i}-when`}
                  value={step?.cue ?? ''}
                  // One short example for the later ones: the box is as tall as its longest.
                  placeholder={i === 0 ? EXAMPLES.when : 'I wake up, next to the bed'}
                  maxLength={200}
                  autoFocus
                  onChange={(e) => writeWords(step, 'cue', e.target.value)}
                />
              </div>
              <label className="zz-label !mb-1" htmlFor={`${id}-${i}`}>
                I will
              </label>
              <div className="!mt-0 flex items-end gap-2">
                <LineText
                  id={`${id}-${i}`}
                  value={step?.action ?? ''}
                  placeholder={i === 0 ? EXAMPLES.doing : 'stretch for five minutes'}
                  maxLength={280}
                  aria-describedby={`${id}-${i}-amount`}
                  onChange={(e) => writeWords(step, 'action', e.target.value)}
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
              {/* Leaves once there is a number, and keeps its space so nothing below moves. */}
              <p
                id={`${id}-${i}-amount`}
                className={cx('zz-hint', saysHowMuch(step?.action ?? '', step?.cue) && 'invisible')}
              >
                Put a number on it.
              </p>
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
  const write = (step: Habit, cue: string) =>
    update((p) => updateHabit(p, goal.id, step.id, { cue: cue || undefined }))
  if (steps.length === 1) {
    return (
      <Question
        subject={steps[0].action}
        title="When and where will you do it?"
        optional
        tip="cue"
        value={steps[0].cue}
        placeholder={EXAMPLES.when}
        onChange={(cue) => write(steps[0], cue)}
      />
    )
  }
  return (
    <>
      <CardHead subject={goal.title} title="When and where will you do each one?" />
      <div className="space-y-6">
        {steps.map((step, i) => (
          <LineField
            key={step.id}
            label={step.action}
            value={step.cue}
            placeholder={EXAMPLES.when}
            autoFocus={i === 0}
            onChange={(cue) => write(step, cue)}
          />
        ))}
        <PassHint />
        <Tip ask="cue" />
      </div>
    </>
  )
}

'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { formatLong, formatMonth } from '../../lib/dates'
import { hasLookedAhead } from '../../lib/ahead'
import { finishLine, firstTimeLine, ifThenLine } from '../../lib/card'
import { EXTRA_GOAL_STEPS, GOAL_STEPS, isGoalSetUp, PLAN_STEPS } from '../../lib/flow'
import { activeHabits, fundedGoals, parkedGoals } from '../../lib/plan'
import { describeHabit } from '../../lib/rules'
import { namedMilestones } from '../../lib/stamps'
import type { Goal, StepId } from '../../lib/types'
import { CardHead } from '../../ui'
import type { StepProps } from '../stepTypes'

const STEP_NAMES: Record<StepId, string> = {
  company: 'Who is planning',
  first_goal: 'First goal',
  wheel: 'Life check',
  goals: 'All goals',
  synergy: 'How goals connect',
  prioritize: 'What is funded',
  why: 'Why',
  target: '13-week target',
  habits: 'Weekly steps',
  worst_day: 'Rough day',
  premortem: 'What could go wrong',
  identity: 'Once it is done',
  stamps: 'Milestones',
  stamp_card: 'Stamp card',
  cards: 'Cards to write',
  first_time: 'First time',
  card: 'The card',
}

/** Every step, now that the person has met them all. */
function StepLinks({ steps, label, onOpen }: { steps: StepId[]; label: string; onOpen: (step: StepId) => void }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-4 gap-y-1">
      {steps.map((id) => (
        <li key={id}>
          <button
            type="button"
            className="min-h-9 cursor-pointer text-[0.95rem] text-[var(--zz-muted)] underline underline-offset-[3px] hover:text-[var(--zz-graphite)]"
            onClick={() => onOpen(id)}
          >
            {STEP_NAMES[id]}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Written({ label, text }: { label: string; text: string }) {
  return (
    <p>
      <span className="font-bold">{label}: </span>
      <span className="zz-hand text-lg">{text}</span>
    </p>
  )
}

/** The two cards have buttons of their own. */
const EDITABLE = [...GOAL_STEPS, ...EXTRA_GOAL_STEPS].filter((id) => id !== 'card' && id !== 'stamp_card')

function GoalSummary({
  goal,
  steps,
  onEdit,
  onSetUp,
  onStamps,
}: {
  goal: Goal
  steps: StepId[]
  onEdit: (step: StepId) => void
  onSetUp: () => void
  onStamps: () => void
}) {
  const deepestWhy = [...goal.why].reverse().find((w) => w.trim())
  const habits = activeHabits(goal)
  const checkpoints = goal.milestones.filter((m) => m.title.trim())
  const milestones = namedMilestones(goal)
  if (!isGoalSetUp(goal)) {
    return (
      <li className="zz-subcard flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="zz-hand text-2xl leading-snug break-words">{goal.title}</p>
          <p className="zz-hint">Funded, not set up yet.</p>
        </div>
        <button type="button" className="zz-btn" onClick={onSetUp}>
          Set it up
        </button>
      </li>
    )
  }
  return (
    <li className="zz-subcard space-y-3">
      <p className="zz-hand text-2xl leading-snug">{goal.title}</p>
      {deepestWhy && (
        <p>
          <span className="font-bold">Why: </span>
          <span className="zz-hand text-lg">{deepestWhy}</span>
        </p>
      )}
      {goal.target && (
        <p>
          <span className="font-bold">By {formatLong(goal.target.due)}: </span>
          <span className="zz-hand text-lg">{finishLine(goal.target)}</span>
        </p>
      )}
      {goal.instead?.trim() && <Written label="Instead" text={goal.instead} />}
      <ul className="space-y-1.5">
        {habits.map((h) => (
          <li key={h.id}>
            <span className="zz-hand text-lg">{describeHabit(h)}</span>
            {h.minimumVersion && <span className="zz-hint">Rough day: {h.minimumVersion}</span>}
            {h.cue?.trim() && <span className="zz-hint">When: {h.cue}</span>}
            {h.enjoyment?.trim() && <span className="zz-hint">To enjoy it: {h.enjoyment}</span>}
            {h.reward?.trim() && <span className="zz-hint">Earned by doing it: {h.reward}</span>}
            {h.focusMonth && <span className="zz-hint">Focus habit for {formatMonth(h.focusMonth)}</span>}
          </li>
        ))}
      </ul>
      {goal.premortem
        .filter((e) => e.failure.trim())
        .map((e) =>
          e.ifThen?.trim() ? (
            <p key={e.id} className="zz-hand text-lg">
              {ifThenLine(e.failure, e.ifThen)}
            </p>
          ) : (
            <Written key={e.id} label="Could get in the way" text={e.failure} />
          ),
        )}
      {milestones.length > 0 && (
        <div>
          <p className="font-bold">Milestones</p>
          <ul>
            {milestones.map((m, i) => (
              <li key={i} className="zz-hand text-lg">
                {m}
              </li>
            ))}
          </ul>
        </div>
      )}
      {checkpoints.length > 0 && (
        <div>
          <p className="font-bold">Later checkpoints</p>
          <ul>
            {checkpoints.map((m) => (
              <li key={m.id} className="zz-hand text-lg">
                {m.title}
                {m.due && `, by ${formatLong(m.due)}`}
              </li>
            ))}
          </ul>
        </div>
      )}
      {goal.firstTime && <Written label="First time" text={firstTimeLine(goal.firstTime)} />}
      {goal.witness?.trim() && <Written label="Showing it to" text={goal.witness} />}
      {goal.celebration?.trim() && <Written label="When the stamp card is full" text={goal.celebration} />}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="zz-btn zz-btn-primary" onClick={() => onEdit('card')}>
          See the card
        </button>
        <button type="button" className="zz-btn" onClick={milestones.length > 0 ? () => onEdit('stamp_card') : onStamps}>
          {milestones.length > 0 ? 'See the stamp card' : 'Make a stamp card'}
        </button>
      </div>
      <div className="border-t border-[var(--zz-rule)] pt-2">
        <StepLinks steps={steps} label={`Change ${goal.title}`} onOpen={onEdit} />
      </div>
    </li>
  )
}

/** One stop of the bigger picture: what it is for, and the way in. */
function Stop({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li className="zz-subcard flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-64 space-y-1">
        <h3 className="font-bold">{title}</h3>
        <p className="zz-hint">{text}</p>
      </div>
      {children}
    </li>
  )
}

interface SummaryProps extends StepProps {
  onSetUp: (goalId: string) => void
  /** Break a goal into milestones, for its stamp card. */
  onStamps: (goalId: string) => void
  /** Start the run for other goals: list, connect, choose. */
  onMore: () => void
}

export function SummaryStep({ plan, goTo, onSetUp, onStamps, onMore }: SummaryProps) {
  const funded = fundedGoals(plan)
  const shelf = parkedGoals(plan)
  const lookedBack = Object.values(plan.lookBack ?? {}).some((a) => a?.trim())
  const last = plan.year - 1
  // The life check made way for the look ahead. Whoever scored their life before can still open it.
  const wholePlanSteps = PLAN_STEPS.filter((id) => id !== 'wheel' || plan.wheel.length > 0)
  const ready = funded.filter(isGoalSetUp).length
  const lede =
    funded.length === 0
      ? 'Nothing is funded yet. Pick the goals to put your energy into.'
      : ready === funded.length
        ? 'This is the whole plan. Copy each goal onto its card, and you will not need this page to follow it.'
        : ready > 0
          ? `${ready} of ${funded.length} goals ready. Start with ${ready === 1 ? 'that one' : 'those'}, or set up the next while you are here.`
          : 'Your goals are funded. Set one up to get started.'
  return (
    <>
      <CardHead
        subject={plan.lookAhead?.movie?.trim()}
        title={`Your ${plan.year} plan`}
        lede={lede}
      />
      {funded.length === 0 ? (
        <button type="button" className="zz-btn zz-btn-primary" onClick={() => goTo('prioritize')}>
          Choose what to fund
        </button>
      ) : (
        <ol className="space-y-4">
          {funded.map((g) => (
            <GoalSummary
              key={g.id}
              goal={g}
              steps={EDITABLE}
              onEdit={(step) => goTo(step, g.id)}
              onSetUp={() => onSetUp(g.id)}
              onStamps={() => onStamps(g.id)}
            />
          ))}
        </ol>
      )}

      {shelf.length > 0 && (
        <section className="mt-8 space-y-2">
          <h2 className="zz-label">On the shelf</h2>
          <p className="zz-hint">Goals waiting their turn. Fund one when you have room for it.</p>
          <ul className="flex flex-wrap gap-2">
            {shelf.map((g) => (
              <li key={g.id} className="zz-hand rounded border-[1.5px] border-[var(--zz-rule)] px-2 py-0.5">
                {g.title}
              </li>
            ))}
          </ul>
          <button type="button" className="zz-btn zz-btn-small" onClick={() => goTo('prioritize')}>
            Choose what to fund
          </button>
        </section>
      )}

      <section className="mt-8 space-y-4 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <div className="space-y-1">
          <h2 className="zz-label text-lg">The bigger picture</h2>
          <p className="zz-hint">
            For whenever you feel like it. Each stop picks up what you wrote at the one before, and you can
            start at any of them.
          </p>
        </div>
        <ol className="space-y-3">
          <Stop title={`Look back at ${last}`} text="What the year behind you left you with, in five short questions.">
            <Link href="/zazen/look-back" className="zz-btn">
              {lookedBack ? 'Open your look back' : 'Look back'}
            </Link>
          </Stop>
          <Stop
            title={`Look ahead to ${plan.year}`}
            text="What you want from the year in front of you, in six short questions. Some answers become ideas for goals."
          >
            <Link href="/zazen/look-ahead" className="zz-btn">
              {hasLookedAhead(plan.lookAhead) ? 'Open your look ahead' : 'Look ahead'}
            </Link>
          </Stop>
          {ready > 0 && (
            <Stop
              title="Your other goals"
              text={`List them, see which ones help each other, and choose what gets your energy next to ${funded[0].title}. Each one you choose gets its own card.`}
            >
              <button type="button" className="zz-btn" onClick={onMore}>
                {shelf.length > 0 || funded.length > 1 ? 'Go through your goals again' : 'List your other goals'}
              </button>
            </Stop>
          )}
        </ol>
        <StepLinks steps={wholePlanSteps} label="Change the whole plan" onOpen={(id) => goTo(id)} />
      </section>

      <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <h2 className="zz-label text-lg">What is zazen?</h2>
        <p className="zz-hint">Where the name comes from, and what this planner borrows from the practice.</p>
        <Link href="/zazen/about" className="zz-btn">
          Learn more
        </Link>
      </section>
    </>
  )
}

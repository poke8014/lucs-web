'use client'

import Link from 'next/link'
import { formatLong, formatMonth } from '../../lib/dates'
import { cardsWritten, GOAL_STEPS, isGoalSetUp, PAPER_STEPS, PLAN_STEPS } from '../../lib/flow'
import { activeHabits, fundedGoals, parkedGoals } from '../../lib/plan'
import { describeHabit, formatAmount } from '../../lib/rules'
import type { Goal, StepId } from '../../lib/types'
import { CardHead } from '../../ui'
import type { StepProps } from '../stepTypes'

const STEP_NAMES: Record<StepId, string> = {
  first_goal: 'First goal',
  wheel: 'Life check',
  goals: 'All goals',
  difficulty: 'Difficulty',
  synergy: 'How goals connect',
  prioritize: 'What is funded',
  why: 'Why',
  identity: 'Future self',
  target: '90-day target',
  habits: 'Weekly habits',
  worst_day: 'Worst day',
  premortem: 'What could go wrong',
  stamps: 'Stamp card',
  cards: 'Cards to write',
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

function GoalSummary({
  goal,
  steps,
  onEdit,
  onSetUp,
}: {
  goal: Goal
  steps: StepId[]
  onEdit: (step: StepId) => void
  onSetUp: () => void
}) {
  const deepestWhy = [...goal.why].reverse().find((w) => w.trim())
  const habits = activeHabits(goal)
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
          <span className="zz-hand text-lg">
            {goal.target.text}
            {goal.target.amount !== undefined && ` (${formatAmount(goal.target.amount, goal.target.unit)})`}
          </span>
        </p>
      )}
      <ul className="space-y-1.5">
        {habits.map((h) => (
          <li key={h.id}>
            <span className="zz-hand text-lg">{describeHabit(h)}</span>
            {h.minimumVersion && <span className="zz-hint">Worst day: {h.minimumVersion}</span>}
            {h.focusMonth && <span className="zz-hint">Focus habit for {formatMonth(h.focusMonth)}</span>}
          </li>
        ))}
      </ul>
      {goal.celebration?.trim() && (
        <p>
          <span className="font-bold">At ten stamps: </span>
          <span className="zz-hand text-lg">{goal.celebration}</span>
        </p>
      )}
      <div className="border-t border-[var(--zz-rule)] pt-2">
        <StepLinks steps={steps} label={`Change ${goal.title}`} onOpen={onEdit} />
      </div>
    </li>
  )
}

interface SummaryProps extends StepProps {
  onSetUp: (goalId: string) => void
  /** Start the run that puts a planned goal on paper. */
  onPaper: () => void
}

export function SummaryStep({ plan, goTo, onSetUp, onPaper }: SummaryProps) {
  const funded = fundedGoals(plan)
  const shelf = parkedGoals(plan)
  const lookedBack = Object.values(plan.lookBack ?? {}).some((a) => a?.trim())
  const written = cardsWritten(plan)
  const ready = funded.filter(isGoalSetUp).length
  const lede =
    funded.length === 0
      ? 'Nothing is funded yet. Pick the goals to put your energy into.'
      : ready === funded.length
        ? 'This is the whole plan. Put it on paper, and you will not need this page to follow it.'
        : ready > 0
          ? `${ready} of ${funded.length} goals ready. Start with ${ready === 1 ? 'that one' : 'those'}, or set up the next while you are here.`
          : 'Your goals are funded. Set one up to get started.'
  return (
    <>
      <CardHead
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
              steps={written ? [...GOAL_STEPS, ...PAPER_STEPS] : GOAL_STEPS}
              onEdit={(step) => goTo(step, g.id)}
              onSetUp={() => onSetUp(g.id)}
            />
          ))}
        </ol>
      )}

      {ready > 0 && (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="zz-btn zz-btn-primary" onClick={onPaper}>
              {written ? 'Make more cards' : 'Make your cards'}
            </button>
            <Link href="/zazen/deck" className="zz-btn">
              Print it as cards
            </Link>
            <Link href="/zazen/change" className="zz-btn">
              Change my plan
            </Link>
          </div>

          <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
            <h2 className="zz-label text-lg">Keep it going on paper</h2>
            <p className="zz-hint">
              One notebook page and a dot for each session is enough to follow your plan. Nothing to
              log here.
            </p>
            <Link href="/zazen/notebook" className="zz-btn">
              Set up a notebook page
            </Link>
          </section>
        </>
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

      <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <h2 className="zz-label text-lg">Look back at {plan.year - 1}</h2>
        <p className="zz-hint">
          {lookedBack
            ? 'Reread what you wrote, or add to it.'
            : 'Five short questions about the year behind you, for whenever you feel like it.'}
        </p>
        <Link href="/zazen/look-back" className="zz-btn">
          {lookedBack ? 'Open your look back' : 'Look back'}
        </Link>
      </section>

      <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <h2 className="zz-label text-lg">Look at the bigger picture</h2>
        {plan.wheel.length === 0 ? (
          <>
            <p className="zz-hint">
              Your first goal has a plan. When you are ready, score each part of your life and see
              whether another goal belongs next to it. There is no rush.
            </p>
            <button type="button" className="zz-btn" onClick={() => goTo('wheel')}>
              Take the life check
            </button>
          </>
        ) : (
          <p className="zz-hint">Add a goal, fund a different one, or score your life again.</p>
        )}
        <StepLinks steps={PLAN_STEPS} label="Change the whole plan" onOpen={(id) => goTo(id)} />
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

'use client'

import Link from 'next/link'
import { formatLong, formatMonth } from '../../lib/dates'
import { activeHabits, fundedGoals, parkedGoals } from '../../lib/plan'
import { describeHabit, formatAmount } from '../../lib/rules'
import type { Goal } from '../../lib/types'
import { CheckInSchedule } from '../../PlanTools'
import { CardHead } from '../../ui'
import type { StepProps } from '../stepTypes'

function GoalSummary({ goal, onEdit }: { goal: Goal; onEdit: (step: string) => void }) {
  const deepestWhy = [...goal.why].reverse().find((w) => w.trim())
  const habits = activeHabits(goal)
  return (
    <li className="zz-subcard space-y-3">
      <p className="zz-hand text-2xl leading-snug">{goal.title}</p>
      {deepestWhy && (
        <p>
          <span className="font-bold">Why: </span>
          <span className="zz-hand text-lg">{deepestWhy}</span>
        </p>
      )}
      {goal.target?.text ? (
        <p>
          <span className="font-bold">By {formatLong(goal.target.due)}: </span>
          <span className="zz-hand text-lg">
            {goal.target.text}
            {goal.target.amount !== undefined && ` (${formatAmount(goal.target.amount, goal.target.unit)})`}
          </span>
        </p>
      ) : (
        <button type="button" className="zz-btn zz-btn-quiet zz-btn-small" onClick={() => onEdit('target')}>
          Set a 90-day target
        </button>
      )}
      {habits.length > 0 ? (
        <ul className="space-y-1.5">
          {habits.map((h) => (
            <li key={h.id}>
              <span className="zz-hand text-lg">{describeHabit(h)}</span>
              {h.minimumVersion && <span className="zz-hint">Worst day: {h.minimumVersion}</span>}
              {h.focusMonth && <span className="zz-hint">Focus habit for {formatMonth(h.focusMonth)}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <button type="button" className="zz-btn zz-btn-quiet zz-btn-small" onClick={() => onEdit('habits')}>
          Add weekly habits
        </button>
      )}
    </li>
  )
}

export function SummaryStep({ plan, update, goTo }: StepProps) {
  const funded = fundedGoals(plan)
  const shelf = parkedGoals(plan)
  return (
    <>
      <CardHead
        title={`Your ${plan.year} plan`}
        lede={
          funded.length > 0
            ? 'Here is what you funded and how you will work on it each week. Everything stays editable.'
            : 'Nothing is funded yet. Pick three to five goals to put your energy into.'
        }
      />
      {funded.length === 0 ? (
        <button type="button" className="zz-btn zz-btn-primary" onClick={() => goTo('prioritize')}>
          Choose what to fund
        </button>
      ) : (
        <ol className="space-y-4">
          {funded.map((g) => (
            <GoalSummary key={g.id} goal={g} onEdit={(step) => goTo(step, g.id)} />
          ))}
        </ol>
      )}

      {shelf.length > 0 && (
        <section className="mt-8 space-y-2">
          <h2 className="zz-label">On the shelf</h2>
          <p className="zz-hint">Not this round. The half-year look back is a good time to swap one in.</p>
          <ul className="flex flex-wrap gap-2">
            {shelf.map((g) => (
              <li key={g.id} className="zz-hand rounded border-[1.5px] border-[var(--zz-rule)] px-2 py-0.5">
                {g.title}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <h2 className="zz-label text-lg">Check-ins</h2>
        <CheckInSchedule plan={plan} update={update} />
      </section>

      {funded.length > 0 && (
        <section className="mt-8 flex flex-wrap gap-2 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
          <Link href="/zazen" className="zz-btn zz-btn-primary">
            Go to this week
          </Link>
          <Link href="/zazen/deck" className="zz-btn">
            Open your deck
          </Link>
        </section>
      )}
    </>
  )
}

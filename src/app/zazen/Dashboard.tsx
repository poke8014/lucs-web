'use client'

import Link from 'next/link'
import { formatLong, formatMonth, formatShort, weekStart } from './lib/dates'
import { cycleTick, missNudge, tickOn, ticksInWeek, weekDates } from './lib/living'
import { cardsWritten, paperReadyGoals } from './lib/flow'
import { activeHabits, focusHabit, focusMonthFor, fundedGoals } from './lib/plan'
import { allCheckInStatuses, CHECK_IN_LABELS } from './lib/periods'
import { formatAmount, formatFrequency } from './lib/rules'
import type { DateString, Goal, Habit, ZazenPlan } from './lib/types'
import LivingNav from './LivingNav'
import { BackupTools } from './PlanTools'
import { cx } from './ui'
import type { PlanUpdate } from './usePlan'

const DAY_LETTER = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const TODAY_LONG = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

function todayTitle(today: DateString): string {
  return TODAY_LONG.format(new Date(`${today}T00:00:00Z`))
}

interface Props {
  plan: ZazenPlan
  today: DateString
  update: PlanUpdate
  replace: (p: ZazenPlan) => void
  startOver: () => void
}

export default function Dashboard({ plan, today, update, replace, startOver }: Props) {
  const goals = fundedGoals(plan)
  const statuses = allCheckInStatuses(plan, today)
  const open = statuses.filter((s) => s.state === 'open')
  const upcoming = statuses
    .filter((s) => s.state === 'upcoming')
    .sort((a, b) => a.due.localeCompare(b.due))[0]
  const month = focusMonthFor(plan, today)
  const focus = focusHabit(plan, month)
  const started = today >= plan.startDate

  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <LivingNav plan={plan} />

      <header className="mb-8">
        <h1 className="zz-title">{todayTitle(today)}</h1>
        <p className="zz-lede">
          {started
            ? `Week of ${formatShort(weekStart(today))}. Showing up is the whole job; the minimum version counts.`
            : `Your ${plan.year} plan starts ${formatLong(plan.startDate)}. Anything you tick before then is a warm-up.`}
        </p>
      </header>

      {open.length > 0 && (
        <section aria-label="Check-ins due" className="mb-6 space-y-3">
          {open.map((s) => (
            <div key={s.type} className="zz-card flex flex-wrap items-center justify-between gap-3 !py-4">
              <div>
                <p className="font-bold">{CHECK_IN_LABELS[s.type]} is open</p>
                <p className="zz-hint">Due {formatShort(s.due)}. It takes a few minutes.</p>
              </div>
              <Link href={`/zazen/check-in?type=${s.type}`} className="zz-btn zz-btn-primary">
                Start it
              </Link>
            </div>
          ))}
        </section>
      )}

      {focus && (
        <section className="zz-card mb-6 !py-4">
          <p className="zz-card-head !mb-2 !pb-1.5 font-bold">Focus for {formatMonth(month)}</p>
          <p className="zz-hand text-xl leading-snug">
            {focus.habit.action || 'Unnamed habit'}, {formatFrequency(focus.habit.perWeek)}
          </p>
          <p className="zz-hint">
            The one habit to protect this month, for {focus.goal.title}.
          </p>
        </section>
      )}

      <section aria-labelledby="week-h" className="zz-stack">
        <div className="zz-card">
          <header className="zz-card-head">
            <h2 id="week-h" className="zz-title">This week</h2>
            <p className="zz-lede">
              Tap a day once for done, twice for the minimum version, a third time to clear it.
            </p>
          </header>
          {goals.length === 0 ? (
            <p>
              Nothing is funded yet.{' '}
              <Link href="/zazen/plan?step=prioritize" className="underline">
                Choose what to fund
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-8">
              {goals.map((g) => (
                <GoalWeek key={g.id} goal={g} plan={plan} today={today} update={update} />
              ))}
            </div>
          )}
        </div>
      </section>

      {upcoming && (
        <p className="zz-hint mt-6">
          Next up: {CHECK_IN_LABELS[upcoming.type].toLowerCase()} on {formatShort(upcoming.due)}.{' '}
          <Link href="/zazen/check-in" className="underline">
            All check-ins
          </Link>
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/zazen/deck" className="zz-btn">
          Open your deck
        </Link>
        <Link href="/zazen/plan?step=summary" className="zz-btn">
          Edit your plan
        </Link>
        {!cardsWritten(plan) && paperReadyGoals(plan).length > 0 && (
          <Link href="/zazen/plan?step=stamps&paper=1" className="zz-btn">
            Make your cards
          </Link>
        )}
      </div>

      <p className="mt-6">
        <Link href="/zazen/about" className="zz-hint underline">
          What is zazen?
        </Link>
      </p>

      <details className="mt-8">
        <summary className="cursor-pointer font-bold">Backup and start over</summary>
        <div className="mt-3">
          <BackupTools plan={plan} replace={replace} startOver={startOver} />
        </div>
      </details>
    </main>
  )
}

function GoalWeek({ goal, plan, today, update }: { goal: Goal; plan: ZazenPlan; today: DateString; update: PlanUpdate }) {
  const habits = activeHabits(goal)
  return (
    <div className="space-y-4">
      <p className="zz-hand text-2xl leading-snug">{goal.title}</p>
      {habits.length === 0 ? (
        <p className="zz-hint">
          No weekly habits yet.{' '}
          <Link
            href={
              goal.target?.text
                ? `/zazen/plan?step=habits&goal=${goal.id}`
                : `/zazen/plan?step=why&goal=${goal.id}&setup=1`
            }
            className="underline"
          >
            {goal.target?.text ? 'Add one' : 'Set this goal up'}
          </Link>
        </p>
      ) : (
        <ul className="space-y-5">
          {habits.map((h) => (
            <HabitWeek key={h.id} habit={h} plan={plan} today={today} update={update} />
          ))}
        </ul>
      )}
    </div>
  )
}

function HabitWeek({ habit, plan, today, update }: { habit: Habit; plan: ZazenPlan; today: DateString; update: PlanUpdate }) {
  const days = weekDates(today)
  const count = ticksInWeek(plan, habit.id, days[0])
  const nudge = missNudge(plan, habit, today)
  const label = `${habit.action || 'Unnamed habit'}${habit.amount !== undefined ? `, ${formatAmount(habit.amount, habit.unit)}` : ''}`

  return (
    <li className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="font-bold">{label}</p>
        <p className="zz-hint tabular-nums">
          {count} of {habit.perWeek} this week
        </p>
      </div>
      <div className="grid max-w-[22rem] grid-cols-7 gap-1.5" role="group" aria-label={`${label}, this week`}>
        {days.map((d, i) => {
          const tick = tickOn(plan, habit.id, d)
          const future = d > today
          const state = tick ? (tick.kind === 'full' ? 'done' : 'minimum version') : 'not done'
          return (
            <button
              key={d}
              type="button"
              disabled={future}
              aria-label={`${formatShort(d)}: ${state}`}
              onClick={() => update((p) => cycleTick(p, habit.id, d))}
              className={cx(
                'flex h-12 flex-col items-center justify-center rounded border-[1.5px] text-[0.8rem] font-bold leading-tight',
                tick?.kind === 'full' && 'border-[var(--zz-ink)] bg-[var(--zz-ink)] text-[var(--zz-card)]',
                tick?.kind === 'minimum' && 'border-dashed border-[var(--zz-ink)] bg-[var(--zz-ink-soft)] text-[var(--zz-ink)]',
                !tick && 'border-[var(--zz-rule)] text-[var(--zz-muted)]',
                d === today && 'outline outline-2 outline-offset-2 outline-[var(--zz-red)]',
                future && 'opacity-40',
              )}
            >
              <span>{DAY_LETTER[i]}</span>
              <span aria-hidden="true" className="text-[0.95rem]">
                {tick ? (tick.kind === 'full' ? '✓' : 'min') : ' '}
              </span>
            </button>
          )
        })}
      </div>
      {nudge && (
        <p className="zz-note zz-note-warn">
          {nudge === 'yesterday'
            ? 'Yesterday got away. Today is the day that counts, and the minimum version is enough.'
            : 'Last week went by. This week is the one that counts, and the minimum version is enough.'}
          {habit.minimumVersion && <span className="zz-hand"> {habit.minimumVersion}</span>}
        </p>
      )}
      {!nudge && habit.minimumVersion && <p className="zz-hint">Worst day: {habit.minimumVersion}</p>}
    </li>
  )
}

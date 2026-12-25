'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { formatLong, formatShort } from '../lib/dates'
import { fundedGoals } from '../lib/plan'
import {
  allCheckInStatuses,
  CHECK_IN_LABELS,
  CHECK_IN_TYPES,
  periodLabel,
  periodToRecord,
} from '../lib/periods'
import type { CheckInType, ZazenPlan } from '../lib/types'
import LivingNav from '../LivingNav'
import { LoadingCard } from '../ui'
import { usePlan } from '../usePlan'
import { HalfYearReview, MonthlyReview, QuarterlyReview, WeeklyReview } from './Reviews'

const LEDES: Record<CheckInType, string> = {
  weekly: 'Fifteen minutes. Count what happened, notice what slipped twice, and change one thing.',
  monthly: 'Look at this month’s focus habit, decide whether it stays, and pick the next one.',
  quarterly: 'Score your 90-day targets, then set the next ones close enough to picture.',
  halfyear: 'Step back. Score your life again, compare it with where you started, and check the focus is still right.',
}

function isType(v: string | null): v is CheckInType {
  return v !== null && (CHECK_IN_TYPES as string[]).includes(v)
}

export default function CheckInView() {
  return (
    <Suspense fallback={<Shell><LoadingCard /></Shell>}>
      <Inner />
    </Suspense>
  )
}

function Shell({ children, plan = null }: { children: React.ReactNode; plan?: ZazenPlan | null }) {
  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <LivingNav plan={plan} />
      {children}
    </main>
  )
}

function Inner() {
  const params = useSearchParams()
  const typeParam = params.get('type')
  const { ready, plan, today, update } = usePlan()

  if (!ready || !plan || !today) {
    return (
      <Shell>
        <LoadingCard />
      </Shell>
    )
  }

  if (fundedGoals(plan).length === 0) {
    return (
      <Shell plan={plan}>
        <div className="zz-card space-y-3">
          <h1 className="zz-title">Nothing to check in on yet.</h1>
          <p className="zz-lede">Check-ins look at the goals you funded and their weekly habits.</p>
          <Link href="/zazen/plan" className="zz-btn zz-btn-primary">
            Plan your year
          </Link>
        </div>
      </Shell>
    )
  }

  const statuses = allCheckInStatuses(plan, today)

  if (!isType(typeParam)) {
    return (
      <Shell plan={plan}>
        <header className="mb-6">
          <h1 className="zz-title">Check-ins</h1>
          <p className="zz-lede">
            Four rhythms, each a little further out. Any of them can be done early; it counts
            toward the period you are in.
          </p>
        </header>
        <ul className="space-y-3">
          {statuses.map((s) => (
            <li key={s.type} className="zz-card flex flex-wrap items-center justify-between gap-3 !py-4">
              <div>
                <p className="font-bold">{CHECK_IN_LABELS[s.type]}</p>
                <p className="zz-hint">
                  {s.state === 'open' && `Open now for ${periodLabel(s.type, s.period).toLowerCase()}, due ${formatShort(s.due)}.`}
                  {s.state === 'done' && `Done for ${periodLabel(s.type, s.period).toLowerCase()}.`}
                  {s.state === 'upcoming' && `Next on ${formatShort(s.due)}.`}
                </p>
              </div>
              <Link
                href={`/zazen/check-in?type=${s.type}`}
                className={s.state === 'open' ? 'zz-btn zz-btn-primary' : 'zz-btn zz-btn-quiet'}
              >
                {s.state === 'open' ? 'Start it' : s.state === 'done' ? 'Redo it' : 'Do it now'}
              </Link>
            </li>
          ))}
        </ul>
        <p className="zz-hint mt-6">
          Reminders come from your calendar. Add them from the summary of{' '}
          <Link href="/zazen/plan?step=summary" className="underline">
            your plan
          </Link>
          .
        </p>
      </Shell>
    )
  }

  const type = typeParam
  const period = periodToRecord(plan, type, today)
  const existing = plan.checkIns.find((c) => c.type === type && c.period === period)
  const props = { plan, today, update, period }

  return (
    <Shell plan={plan}>
      <div className="zz-stack">
        <div className="zz-card">
          <header className="zz-card-head">
            <p className="zz-hint mb-1">{periodLabel(type, period)}</p>
            <h1 className="zz-title">{CHECK_IN_LABELS[type]}</h1>
            <p className="zz-lede">{LEDES[type]}</p>
            {existing && (
              <p className="zz-note mt-3">
                You already did this one on {formatLong(existing.completedAt.slice(0, 10))}. Saving
                again replaces it.
              </p>
            )}
          </header>
          {type === 'weekly' && <WeeklyReview key={period} {...props} />}
          {type === 'monthly' && <MonthlyReview key={period} {...props} />}
          {type === 'quarterly' && <QuarterlyReview key={period} {...props} />}
          {type === 'halfyear' && <HalfYearReview key={period} {...props} />}
        </div>
      </div>
    </Shell>
  )
}

'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { firstUnfinishedStep, fundedGoals, hasAnyProgress, openGoals, parkUnfunded } from '../lib/plan'
import type { StepId, ZazenPlan } from '../lib/types'
import { cx, GoalTabs, LoadingCard } from '../ui'
import { usePlan } from '../usePlan'
import type { GoalStepProps, StepProps } from './stepTypes'
import { BackupTools } from '../PlanTools'
import { HabitsStep, PremortemStep, TargetStep, WorstDayStep } from './steps/BuildSteps'
import { DifficultyStep, PrioritizeStep, SynergyStep } from './steps/ChooseSteps'
import { GoalsStep, WheelStep } from './steps/GatherSteps'
import { SummaryStep } from './steps/SummaryStep'
import { IdentityStep, WhyStep } from './steps/WhySteps'

type WizardStepId = StepId | 'summary'
const CHAPTERS = ['Gather', 'Choose', 'Why', 'Build'] as const
type Chapter = (typeof CHAPTERS)[number]

interface StepEntry {
  id: WizardStepId
  title: string
  chapter: Chapter | null
  perGoal: boolean
}

const REGISTRY: StepEntry[] = [
  { id: 'wheel', title: 'Life check', chapter: 'Gather', perGoal: false },
  { id: 'goals', title: 'Goals', chapter: 'Gather', perGoal: false },
  { id: 'difficulty', title: 'Difficulty', chapter: 'Choose', perGoal: false },
  { id: 'synergy', title: 'Synergy', chapter: 'Choose', perGoal: false },
  { id: 'prioritize', title: 'Prioritize', chapter: 'Choose', perGoal: false },
  { id: 'why', title: 'Why', chapter: 'Why', perGoal: true },
  { id: 'identity', title: 'Future self', chapter: 'Why', perGoal: true },
  { id: 'target', title: '90 days', chapter: 'Build', perGoal: true },
  { id: 'habits', title: 'Weekly habits', chapter: 'Build', perGoal: true },
  { id: 'worst_day', title: 'Worst day', chapter: 'Build', perGoal: true },
  { id: 'premortem', title: 'Pre-mortem', chapter: 'Build', perGoal: true },
  { id: 'summary', title: 'Your plan', chapter: null, perGoal: false },
]

const IDS = REGISTRY.map((s) => s.id)

function isWizardStepId(v: string | null): v is WizardStepId {
  return v !== null && (IDS as string[]).includes(v)
}

function entryFor(id: WizardStepId): StepEntry {
  return REGISTRY.find((s) => s.id === id)!
}

function stepSettled(plan: ZazenPlan, id: WizardStepId): boolean {
  return id === 'summary' || plan.steps[id] === 'done' || plan.steps[id] === 'skipped'
}

export default function Wizard() {
  return (
    <Suspense fallback={<Frame><LoadingCard /></Frame>}>
      <WizardInner />
    </Suspense>
  )
}

function Frame({ children, year }: { children: ReactNode; year?: number }) {
  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <Link href="/zazen" className="text-lg font-bold no-underline">
          Zazen
        </Link>
        {year && <span className="zz-hint">Planning {year}, saved in this browser</span>}
      </div>
      {children}
    </main>
  )
}

function WizardInner() {
  const router = useRouter()
  const params = useSearchParams()
  const stepParam = params.get('step')
  const goalParam = params.get('goal')
  const { ready, plan, today, update, replace, startOver } = usePlan()

  const [current, setCurrent] = useState<WizardStepId>(isWizardStepId(stepParam) ? stepParam : 'wheel')
  const [goalId, setGoalId] = useState<string | null>(goalParam)
  const [resumed, setResumed] = useState(false)
  const [deal, setDeal] = useState(0)

  // Resume: with no deep link, open a plan with progress at its first open step.
  const resumeChecked = useRef(false)
  useEffect(() => {
    if (!ready || !plan || resumeChecked.current) return
    resumeChecked.current = true
    if (isWizardStepId(stepParam) || !hasAnyProgress(plan)) return
    // One-time jump after localStorage hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrent(firstUnfinishedStep(plan) ?? 'summary')
    setResumed(true)
  }, [ready, plan, stepParam])

  if (!ready || !plan || !today) {
    return (
      <Frame>
        <LoadingCard />
      </Frame>
    )
  }

  const funded = fundedGoals(plan)
  const entry = entryFor(current)
  const index = IDS.indexOf(current)
  const goal = entry.perGoal ? (funded.find((g) => g.id === goalId) ?? funded[0]) : undefined
  const goalIndex = goal ? funded.indexOf(goal) : -1

  function goTo(id: string, gid?: string) {
    if (!isWizardStepId(id)) return
    setCurrent(id)
    setGoalId(gid ?? null)
    setResumed(false)
    setDeal((d) => d + 1)
    const q = new URLSearchParams({ step: id })
    if (gid) q.set('goal', gid)
    router.replace(`/zazen/plan?${q.toString()}`, { scroll: false })
    window.scrollTo({ top: 0 })
  }

  function settle(status: 'done' | 'skipped') {
    if (current === 'summary') return
    const id = current
    update((p) => {
      const next = { ...p, steps: { ...p.steps, [id]: status } }
      return id === 'prioritize' && status === 'done' ? parkUnfunded(next) : next
    })
  }

  function stepTo(target: WizardStepId, atEnd: 'first' | 'last') {
    const e = entryFor(target)
    const gid = e.perGoal && funded.length ? funded[atEnd === 'first' ? 0 : funded.length - 1].id : undefined
    goTo(target, gid)
  }

  function next() {
    if (goal && goalIndex < funded.length - 1) {
      goTo(current, funded[goalIndex + 1].id)
      return
    }
    settle('done')
    if (index < IDS.length - 1) stepTo(IDS[index + 1], 'first')
  }

  function back() {
    if (goal && goalIndex > 0) {
      goTo(current, funded[goalIndex - 1].id)
      return
    }
    if (index > 0) stepTo(IDS[index - 1], 'last')
  }

  function skip() {
    settle('skipped')
    if (index < IDS.length - 1) stepTo(IDS[index + 1], 'first')
  }

  const stepProps: StepProps = { plan, update, today, goTo }
  const needsGoals = current === 'goals' && openGoals(plan).length === 0
  const nextIsGoal = !!goal && goalIndex < funded.length - 1
  const nextLabel = nextIsGoal
    ? 'Next goal'
    : IDS[index + 1] === 'summary'
      ? 'See your plan'
      : 'Next'

  return (
    <Frame year={plan.year}>
      <ChapterTabs plan={plan} current={current} onPick={(id) => stepTo(id, 'first')} />

      <div className="zz-stack">
        <div key={`${current}-${goal?.id ?? ''}-${deal}`} className="zz-card zz-deal rounded-tl-none">
          <StepRow current={current} plan={plan} onPick={(id) => stepTo(id, 'first')} />
          {resumed && (
            <p className="zz-note mb-5" role="status">
              Picking up where you left off.
            </p>
          )}
          {entry.perGoal && !goal ? (
            <NeedsFunding goTo={goTo} />
          ) : (
            <>
              {goal && (
                <GoalTabs goals={funded} currentId={goal.id} onSelect={(id) => goTo(current, id)} />
              )}
              <StepBody id={current} props={stepProps} goal={goal} />
            </>
          )}
          {current === 'summary' && (
            <section className="mt-8 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
              <h2 className="zz-label mb-2 text-lg">Backup</h2>
              <BackupTools plan={plan} replace={replace} startOver={startOver} />
            </section>
          )}
        </div>
      </div>

      <nav className="zz-footer flex items-center justify-between gap-3" aria-label="Step navigation">
        <button
          type="button"
          className="zz-btn"
          onClick={back}
          disabled={index === 0 && goalIndex <= 0}
        >
          Back
        </button>
        {current !== 'summary' && (
          <div className="flex items-center gap-1">
            {current !== 'goals' && (
              <button type="button" className="zz-btn zz-btn-quiet" onClick={skip}>
                Skip
              </button>
            )}
            <button
              type="button"
              className="zz-btn zz-btn-primary"
              onClick={next}
              disabled={needsGoals}
              title={needsGoals ? 'Add at least one goal first' : undefined}
            >
              {nextLabel}
            </button>
          </div>
        )}
      </nav>
    </Frame>
  )
}

function StepBody({ id, props, goal }: { id: WizardStepId; props: StepProps; goal?: GoalStepProps['goal'] }) {
  const g = goal ? { ...props, goal } : null
  switch (id) {
    case 'wheel':
      return <WheelStep {...props} />
    case 'goals':
      return <GoalsStep {...props} />
    case 'difficulty':
      return <DifficultyStep {...props} />
    case 'synergy':
      return <SynergyStep {...props} />
    case 'prioritize':
      return <PrioritizeStep {...props} />
    case 'why':
      return g && <WhyStep {...g} />
    case 'identity':
      return g && <IdentityStep {...g} />
    case 'target':
      return g && <TargetStep {...g} />
    case 'habits':
      return g && <HabitsStep {...g} />
    case 'worst_day':
      return g && <WorstDayStep {...g} />
    case 'premortem':
      return g && <PremortemStep {...g} />
    case 'summary':
      return <SummaryStep {...props} />
  }
}

function NeedsFunding({ goTo }: { goTo: StepProps['goTo'] }) {
  return (
    <div className="space-y-3 py-6">
      <h1 className="zz-title">Fund a goal first.</h1>
      <p className="zz-lede">
        This step works on the goals you funded, one at a time. Pick three to five to put your
        energy into, then come back.
      </p>
      <button type="button" className="zz-btn zz-btn-primary" onClick={() => goTo('prioritize')}>
        Choose what to fund
      </button>
    </div>
  )
}

/** Card-file dividers: one tab per chapter, plus the plan at the end. */
function ChapterTabs({
  plan,
  current,
  onPick,
}: {
  plan: ZazenPlan
  current: WizardStepId
  onPick: (id: WizardStepId) => void
}) {
  const active = entryFor(current).chapter
  return (
    <nav aria-label="Chapters" className="zz-tabs">
      {CHAPTERS.map((ch) => {
        const steps = REGISTRY.filter((s) => s.chapter === ch)
        const settled = steps.every((s) => stepSettled(plan, s.id))
        return (
          <button
            key={ch}
            type="button"
            className={cx('zz-tab', settled && 'zz-tab-done')}
            aria-current={active === ch ? 'step' : undefined}
            onClick={() => onPick(steps[0].id)}
          >
            {ch}
            {settled && <span className="sr-only"> (done)</span>}
          </button>
        )
      })}
      <button
        type="button"
        className="zz-tab"
        aria-current={current === 'summary' ? 'step' : undefined}
        onClick={() => onPick('summary')}
      >
        Plan
      </button>
    </nav>
  )
}

/** The steps inside the current chapter. */
function StepRow({
  current,
  plan,
  onPick,
}: {
  current: WizardStepId
  plan: ZazenPlan
  onPick: (id: WizardStepId) => void
}) {
  const chapter = entryFor(current).chapter
  if (!chapter) return null
  const steps = REGISTRY.filter((s) => s.chapter === chapter)
  return (
    <ol className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-[0.9rem]">
      {steps.map((s) => {
        const isCurrent = s.id === current
        const status = s.id === 'summary' ? 'todo' : plan.steps[s.id]
        return (
          <li key={s.id}>
            <button
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => onPick(s.id)}
              className={cx(
                'border-b-2 pb-0.5 font-bold',
                isCurrent
                  ? 'border-[var(--zz-red)] text-[var(--zz-graphite)]'
                  : 'border-transparent text-[var(--zz-muted)] hover:text-[var(--zz-graphite)]',
              )}
            >
              {s.title}
              {status === 'done' && !isCurrent && <span aria-label=" done"> ✓</span>}
              {status === 'skipped' && !isCurrent && <span className="font-normal"> (skipped)</span>}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

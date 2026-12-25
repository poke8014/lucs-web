'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  GOAL_STEPS,
  isGoalStep,
  reachableStep,
  settleStep,
  stepBlocker,
  walkthroughDone,
  walkthroughGoal,
  walkthroughSteps,
} from '../lib/flow'
import { fundedGoals, hasAnyProgress, STEP_IDS } from '../lib/plan'
import type { Goal, StepId } from '../lib/types'
import LivingNav from '../LivingNav'
import { BackupTools } from '../PlanTools'
import { LoadingCard } from '../ui'
import { usePlan } from '../usePlan'
import type { GoalStepProps, StepProps } from './stepTypes'
import { HabitsStep, PremortemStep, TargetStep, WorstDayStep } from './steps/BuildSteps'
import { DifficultyStep, PrioritizeStep, SynergyStep } from './steps/ChooseSteps'
import { FirstGoalStep, GoalsStep, WheelStep } from './steps/GatherSteps'
import { CardsStep, StampsStep } from './steps/PaperSteps'
import { SummaryStep } from './steps/SummaryStep'
import { IdentityStep, WhyStep } from './steps/WhySteps'

type WizardStepId = StepId | 'summary'

/**
 * walkthrough: the first pass, one step at a time, nothing ahead is reachable.
 * setup: the per-goal steps in a row, for each goal after the first.
 * edit: one step opened from the plan page, then straight back to it.
 */
type Mode = 'walkthrough' | 'setup' | 'edit'

function isStepId(v: string | null): v is StepId {
  return v !== null && (STEP_IDS as string[]).includes(v)
}

function stepUrl(id: WizardStepId, goalId?: string, setup?: boolean): string {
  const q = new URLSearchParams({ step: id })
  if (goalId) q.set('goal', goalId)
  if (setup) q.set('setup', '1')
  return `/zazen/plan?${q.toString()}`
}

export default function Wizard() {
  return (
    <Suspense fallback={<Frame><LoadingCard /></Frame>}>
      <WizardInner />
    </Suspense>
  )
}

function Frame({ children, header }: { children: ReactNode; header?: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8">
      {header ?? (
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <Link href="/zazen" className="text-lg font-bold no-underline">
            Zazen
          </Link>
          <span className="zz-hint">Saved in this browser</span>
        </div>
      )}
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
  const [resumed, setResumed] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const shownKey = useRef<string | null>(null)

  const walking = !!plan && !walkthroughDone(plan)
  const asked = isStepId(stepParam) ? stepParam : null
  const current: WizardStepId = plan && walking ? reachableStep(plan, asked) : (asked ?? 'summary')

  const funded = plan ? fundedGoals(plan) : []
  const perGoal = current !== 'summary' && isGoalStep(current)
  let goal: Goal | undefined
  if (plan && perGoal) {
    goal = walking
      ? walkthroughGoal(plan)
      : (funded.find((g) => g.id === goalParam) ?? (funded.length === 1 ? funded[0] : undefined))
  }
  const mode: Mode = walking ? 'walkthrough' : goal && params.get('setup') === '1' ? 'setup' : 'edit'

  // Keep the URL on the step being shown, so answers typed into it can't move
  // the page along, and a reload or the back button lands in the right place.
  useEffect(() => {
    if (!ready || !plan || stepParam === current) return
    if (walking && !stepParam && hasAnyProgress(plan)) {
      // One-time note after localStorage hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResumed(true)
    }
    router.replace(stepUrl(current), { scroll: false })
  }, [ready, plan, stepParam, current, walking, router])

  // Each step is its own page: start at the top, with focus on the new card.
  const pageKey = ready ? `${current}-${goal?.id ?? ''}` : null
  useEffect(() => {
    if (pageKey === null) return
    const first = shownKey.current === null
    const changed = shownKey.current !== pageKey
    shownKey.current = pageKey
    if (first || !changed) return
    window.scrollTo({ top: 0 })
    const card = cardRef.current
    if (card && !card.contains(document.activeElement)) card.focus({ preventScroll: true })
  }, [pageKey])

  if (!ready || !plan || !today) {
    return (
      <Frame>
        <LoadingCard />
      </Frame>
    )
  }

  function open(id: WizardStepId, goalId?: string, setup?: boolean) {
    setResumed(false)
    router.push(stepUrl(id, goalId, setup), { scroll: false })
  }

  /** Links inside a step. A setup run stays a setup run while it is on the same goal. */
  function goTo(id: string, goalId?: string) {
    if (id !== 'summary' && !isStepId(id)) return
    open(id, goalId, mode === 'setup' && goalId === goal?.id)
  }

  const stepProps: StepProps = { plan, update, today, goTo }

  if (current === 'summary') {
    return (
      <Frame header={<LivingNav plan={plan} />}>
        <div className="zz-stack mb-16">
          <div key="summary" ref={cardRef} tabIndex={-1} className="zz-card zz-deal outline-none">
            <SummaryStep {...stepProps} onSetUp={(id) => open(GOAL_STEPS[0], id, true)} />
            <section className="mt-8 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
              <h2 className="zz-label mb-2 text-lg">Backup</h2>
              <BackupTools plan={plan} replace={replace} startOver={startOver} />
            </section>
          </div>
        </div>
      </Frame>
    )
  }

  const step = current
  const steps = mode === 'walkthrough' ? walkthroughSteps(plan) : mode === 'setup' ? GOAL_STEPS : [step]
  const index = steps.indexOf(step)
  const nextStep = steps[index + 1]
  // Measured against every step, so the bar never slips back when synergy joins the walkthrough.
  const track = mode === 'walkthrough' ? STEP_IDS : steps
  const blocker = mode === 'edit' ? null : stepBlocker(plan, step, goal)

  function next() {
    update((p) => settleStep(p, step))
    if (nextStep) open(nextStep, mode === 'setup' ? goal?.id : undefined, mode === 'setup')
    else open('summary')
  }

  function back() {
    const prev = steps[index - 1]
    if (prev) open(prev, mode === 'setup' ? goal?.id : undefined, mode === 'setup')
    else open('summary')
  }

  // An edit has one way out, Done. The walkthrough's first step has nowhere to go back to.
  const showBack = mode === 'setup' || index > 0
  const nextLabel = mode === 'edit' ? 'Done' : nextStep ? 'Next' : 'My cards are written'

  return (
    <Frame>
      {mode !== 'edit' && <Progress value={track.indexOf(step) / track.length} />}

      <div className="zz-stack">
        <div key={pageKey} ref={cardRef} tabIndex={-1} className="zz-card zz-deal outline-none">
          {resumed && (
            <p className="zz-note mb-5" role="status">
              Picking up where you left off.
            </p>
          )}
          {mode === 'walkthrough' && step === GOAL_STEPS[0] && funded.length > 1 && (
            <p className="zz-note mb-5">
              Let&rsquo;s take your top goal all the way first. The others can wait until it is ready.
            </p>
          )}
          {perGoal && !goal ? (
            <PickGoal goals={funded} onPick={(id) => goTo(step, id)} onFund={() => goTo('prioritize')} />
          ) : (
            <StepBody
              id={step}
              props={stepProps}
              goal={goal}
              onNext={() => {
                if (!blocker) next()
              }}
            />
          )}
        </div>
      </div>

      <nav className="zz-footer" aria-label="Step navigation">
        {blocker && (
          <p id="zz-blocker" className="zz-hint mb-2 text-right">
            {blocker}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          {showBack ? (
            <button type="button" className="zz-btn" onClick={back}>
              {index > 0 ? 'Back' : 'Back to your plan'}
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            className="zz-btn zz-btn-primary"
            onClick={next}
            disabled={blocker !== null}
            aria-describedby={blocker ? 'zz-blocker' : undefined}
          >
            {nextLabel}
          </button>
        </div>
      </nav>
    </Frame>
  )
}

/** How far along, without naming what is ahead. */
function Progress({ value }: { value: number }) {
  const percent = Math.round(value * 100)
  return (
    <div
      role="progressbar"
      aria-label="Setup progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="zz-progress"
    >
      <span style={{ width: `${Math.max(percent, 3)}%` }} />
    </div>
  )
}

function StepBody({
  id,
  props,
  goal,
  onNext,
}: {
  id: StepId
  props: StepProps
  goal?: GoalStepProps['goal']
  onNext: () => void
}) {
  const g = goal ? { ...props, goal } : null
  switch (id) {
    case 'first_goal':
      return <FirstGoalStep {...props} onNext={onNext} />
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
    case 'stamps':
      return g && <StampsStep {...g} />
    case 'cards':
      return g && <CardsStep {...g} />
  }
}

/** A per-goal step opened without saying which goal, e.g. from a check-in. */
function PickGoal({
  goals,
  onPick,
  onFund,
}: {
  goals: Goal[]
  onPick: (id: string) => void
  onFund: () => void
}) {
  if (goals.length === 0) {
    return (
      <div className="space-y-3">
        <h1 className="zz-title">Fund a goal first.</h1>
        <p className="zz-lede">This page works on a goal you funded. Pick at least one, then come back.</p>
        <button type="button" className="zz-btn" onClick={onFund}>
          Choose what to fund
        </button>
      </div>
    )
  }
  return (
    <div className="space-y-5">
      <h1 className="zz-title">Which goal is this for?</h1>
      <ul className="space-y-2">
        {goals.map((g) => (
          <li key={g.id}>
            <button type="button" className="zz-chip w-full" onClick={() => onPick(g.id)}>
              <span className="zz-hand text-xl leading-snug">{g.title || 'Untitled goal'}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

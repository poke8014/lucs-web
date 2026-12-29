'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  GOAL_STEPS,
  isGoalStep,
  MORE_STEPS,
  PARTS,
  PAPER_STEPS,
  paperReadyGoals,
  reachableStep,
  settleStep,
  stepBlocker,
  tidyWeeklySteps,
  walkthroughDone,
  walkthroughGoal,
  WALKTHROUGH_STEPS,
} from '../lib/flow'
import { currentAsk, lastAsk, neighborAsk, type AskId } from '../lib/asks'
import { fundedGoals, hasAnyProgress, STEP_IDS } from '../lib/plan'
import type { Goal, StepId } from '../lib/types'
import LivingNav from '../LivingNav'
import { BackupTools } from '../PlanTools'
import { cx, LoadingCard } from '../ui'
import { usePlan } from '../usePlan'
import CardSwap from './CardSwap'
import type { GoalStepProps, StepProps } from './stepTypes'
import { HabitsStep, PremortemStep, TargetStep, WorstDayStep } from './steps/BuildSteps'
import AskCard from './steps/Asks'
import { PrioritizeStep, SynergyStep } from './steps/ChooseSteps'
import { CardStep } from './steps/CardStep'
import { FirstTimeStep } from './steps/FirstTimeStep'
import { CompanyStep, FirstGoalStep, GoalsStep, WheelStep } from './steps/GatherSteps'
import { CardsStep, StampsStep } from './steps/PaperSteps'
import { SummaryStep } from './steps/SummaryStep'
import { IdentityStep, WhyStep } from './steps/WhySteps'
import { useEnterForNext } from './useEnterForNext'

type WizardStepId = StepId | 'summary'

/**
 * walkthrough: the first pass, one goal, one step at a time, nothing ahead is reachable.
 * setup: the per-goal steps in a row, for each goal after the first.
 * more: list other goals, see how they connect, choose what to fund.
 * paper: the older set of cards and stamps, for plans that already used it.
 * edit: one step opened from the plan page, then straight back to it.
 */
type Mode = 'walkthrough' | 'setup' | 'more' | 'paper' | 'edit'

/** The runs that carry on from step to step, kept in the URL as `setup=1`, `more=1` or `paper=1`. */
type Run = 'setup' | 'more' | 'paper'

/** What to do with an answer when friends plan together. Asking beats advising. */
const TOGETHER: Partial<Record<StepId, string>> = {
  first_goal: 'Everyone writes one first. Then read them out loud.',
  why: 'Share as much as you like. Passing is fine.',
  target: 'Ask each other: how could I tell, that day, that you did it?',
  habits: 'Ask each other: is it clear when it happens, and what you will do?',
  worst_day: 'Ask each other: is it small enough for a truly bad day?',
  premortem: 'Ask each other: what has helped you get back to something before?',
  first_time: 'Could the first time be together? Pick a day that works for everyone.',
  card: 'Read the front of your cards to each other. Then swap, and check that you can follow them.',
}

function isStepId(v: string | null): v is StepId {
  return v !== null && (STEP_IDS as string[]).includes(v)
}

function stepUrl(id: WizardStepId, goalId?: string, run?: Run, ask?: AskId): string {
  const q = new URLSearchParams({ step: id })
  if (goalId) q.set('goal', goalId)
  if (run) q.set(run, '1')
  if (ask) q.set('ask', ask)
  return `/zazen/plan?${q.toString()}`
}

export default function Wizard() {
  return (
    <Suspense fallback={<Frame><LoadingCard /></Frame>}>
      <WizardInner />
    </Suspense>
  )
}

function Frame({ children, header, arriving }: { children: ReactNode; header?: ReactNode; arriving?: boolean }) {
  return (
    <main className={cx('mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8', arriving && 'zz-arrive')}>
      {header ?? (
        <div className="zz-screen-only mb-5 flex items-baseline justify-between gap-4">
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
  const params = useSearchParams()
  const stepParam = params.get('step')
  const goalParam = params.get('goal')
  const { ready, plan, today, update, replace, startOver } = usePlan()
  const [resumed, setResumed] = useState(false)
  // Read once: the first URL clean-up below drops it, and a reload shouldn't replay the entrance.
  const [arriving] = useState(() => params.get('from') === 'start')
  const cardRef = useRef<HTMLDivElement>(null)
  const shownKey = useRef<string | null>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  useEnterForNext(nextRef)

  const walking = !!plan && !walkthroughDone(plan)
  const asked = isStepId(stepParam) ? stepParam : null
  const current: WizardStepId = plan && walking ? reachableStep(plan, asked) : (asked ?? 'summary')

  const onPaper = !walking && params.get('paper') === '1' && current !== 'summary' && PAPER_STEPS.includes(current)
  const choices = !plan ? [] : onPaper ? paperReadyGoals(plan) : fundedGoals(plan)
  const perGoal = current !== 'summary' && isGoalStep(current)
  let goal: Goal | undefined
  if (plan && perGoal) {
    goal = walking
      ? walkthroughGoal(plan)
      : (choices.find((g) => g.id === goalParam) ?? (choices.length === 1 ? choices[0] : undefined))
  }
  // Without a goal there is nothing to run yet: the page asks which one first.
  const mode: Mode = walking
    ? 'walkthrough'
    : goal && onPaper
      ? 'paper'
      : goal && params.get('setup') === '1' && GOAL_STEPS.includes(current as StepId)
        ? 'setup'
        : params.get('more') === '1' && (MORE_STEPS as string[]).includes(current)
          ? 'more'
          : 'edit'

  // Every run asks one question at a time; an edit shows the whole form.
  const ask = current !== 'summary' && mode !== 'edit' && goal ? currentAsk(current, params.get('ask'), goal) : null

  // Keep the URL on the step being shown, so answers typed into it can't move
  // the page along, and a reload or the back button lands in the right place.
  useEffect(() => {
    if (!ready || !plan || stepParam === current) return
    if (walking && !stepParam && hasAnyProgress(plan)) {
      // One-time note after localStorage hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResumed(true)
    }
    window.history.replaceState(null, '', stepUrl(current))
  }, [ready, plan, stepParam, current, walking])

  // Each question is its own page: start at the top, with focus on the new card.
  const pageKey = ready ? `${current}-${goal?.id ?? ''}-${ask ?? ''}` : null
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
    return <Frame arriving={arriving}>{!arriving && <LoadingCard />}</Frame>
  }

  function open(id: WizardStepId, goalId?: string, run?: Run, askId?: AskId) {
    setResumed(false)
    // Not router.push: in a production build it treats every ?step= as the page first
    // loaded and goes nowhere. useSearchParams follows the history API just the same.
    window.history.pushState(null, '', stepUrl(id, goalId, run, askId))
  }

  /** Links inside a step. A setup run stays a setup run while it is on the same goal. */
  function goTo(id: string, goalId?: string) {
    if (id !== 'summary' && !isStepId(id)) return
    open(id, goalId, mode === 'setup' && goalId === goal?.id ? 'setup' : undefined)
  }

  const stepProps: StepProps = { plan, update, today, goTo }

  if (current === 'summary') {
    return (
      <CardSwap cardKey={pageKey ?? ''} cardRef={cardRef}>
        <Frame header={<LivingNav plan={plan} />}>
          <div className="zz-stack mb-16">
            <div key="summary" ref={cardRef} tabIndex={-1} className="zz-card zz-swap outline-none">
              <SummaryStep
                {...stepProps}
                onSetUp={(id) => open(GOAL_STEPS[0], id, 'setup')}
                onMore={() => open(MORE_STEPS[0], undefined, 'more')}
              />
              <section className="mt-8 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
                <h2 className="zz-label mb-2 text-lg">Backup</h2>
                <BackupTools plan={plan} replace={replace} startOver={startOver} />
              </section>
            </div>
          </div>
        </Frame>
      </CardSwap>
    )
  }

  const step = current
  const steps =
    mode === 'walkthrough'
      ? WALKTHROUGH_STEPS
      : mode === 'setup'
        ? GOAL_STEPS
        : mode === 'more'
          ? MORE_STEPS
          : mode === 'paper'
            ? PAPER_STEPS
            : [step]
  const index = steps.indexOf(step)
  const nextStep = steps[index + 1]
  const friends = plan.company === 'friends'
  const earlierAsk = ask && goal ? neighborAsk(step, ask, goal, -1, friends) : undefined
  const laterAsk = ask && goal ? neighborAsk(step, ask, goal, 1, friends) : undefined
  // The why is required, but it comes after the question about what to do instead.
  const blocker = mode === 'edit' || ask === 'instead' ? null : stepBlocker(plan, step, goal)

  const run: Run | undefined = mode === 'setup' || mode === 'more' || mode === 'paper' ? mode : undefined
  const moveTo = (id: StepId, askId?: AskId) => open(id, run && goal?.id, run, askId)

  // Still asking which goal: nothing has been answered, so there is nothing to record.
  const picking = perGoal && !goal

  function next() {
    if (picking) return open('summary')
    if (ask && goal) {
      if (ask === 'action') update((p) => tidyWeeklySteps(p, goal.id))
      if (laterAsk) return moveTo(step, laterAsk)
    }
    update((p) => settleStep(p, step))
    if (nextStep) moveTo(nextStep)
    else open('summary')
  }

  function back() {
    if (earlierAsk) return moveTo(step, earlierAsk)
    const prev = steps[index - 1]
    if (prev) moveTo(prev, lastAsk(prev, goal, friends))
    else open('summary')
  }

  // An edit has one way out, Done. The walkthrough's first step has nowhere to go back to.
  const showBack = run !== undefined || index > 0
  const nextLabel = picking
    ? 'Back to your plan'
    : ask === 'write'
      ? 'My cards are written'
      : mode === 'edit' || ask === 'share'
        ? 'Done'
        : nextStep || laterAsk
          ? 'Next'
          : 'See your plan'

  return (
    <CardSwap cardKey={pageKey ?? ''} cardRef={cardRef}>
      <Frame arriving={arriving}>
        {(mode === 'paper' || mode === 'more') && <Progress value={index / steps.length} />}
        {(mode === 'walkthrough' || mode === 'setup') && step !== 'card' && <PartProgress step={step} steps={steps} />}

        <div className="zz-stack">
          <div key={pageKey} ref={cardRef} tabIndex={-1} className="zz-card zz-swap outline-none">
            {resumed && (
              <p className="zz-note mb-5" role="status">
                Picking up where you left off.
              </p>
            )}
            {picking ? (
              <PickGoal goals={choices} onPick={(id) => open(step, id, onPaper ? 'paper' : undefined)} onFund={() => goTo('prioritize')} />
            ) : ask && goal ? (
              <AskCard {...stepProps} goal={goal} ask={ask} />
            ) : (
              <StepBody id={step} props={stepProps} goal={goal} />
            )}
            {friends && (mode === 'walkthrough' || mode === 'setup') && TOGETHER[step] && (
              <p className="zz-note zz-screen-only mt-6">
                <strong>Together:</strong> {TOGETHER[step]}
              </p>
            )}
          </div>
        </div>

        <nav className="zz-footer zz-screen-only" aria-label="Step navigation">
          {blocker && (
            <p id="zz-blocker" className="zz-hint mb-2 text-right">
              {blocker}
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            {showBack ? (
              <button type="button" className="zz-btn" onClick={back}>
                {index > 0 || earlierAsk ? 'Back' : 'Back to your plan'}
              </button>
            ) : (
              <span />
            )}
            <button
              // Enter does nothing while a goal still has to be picked.
              ref={picking ? undefined : nextRef}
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
    </CardSwap>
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

/**
 * The parts of setting up a goal: one stretch of the bar each, filling as the
 * steps go by. Only the part being worked on is named.
 */
function PartProgress({ step, steps }: { step: StepId; steps: StepId[] }) {
  const parts = PARTS.map((p) => ({ ...p, steps: p.steps.filter((id) => steps.includes(id)) }))
  const now = parts.findIndex((p) => p.steps.includes(step))
  const { name, steps: inPart } = parts[now]
  return (
    <div
      role="progressbar"
      aria-label="Setup progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((steps.indexOf(step) / steps.length) * 100)}
      aria-valuetext={`${name}, part ${now + 1} of ${parts.length}`}
      className="mb-5"
    >
      <p className="zz-label mb-1.5">{name}</p>
      <div className="flex gap-1.5">
        {parts.map((p, i) => {
          const done = i < now ? 1 : i > now ? 0 : (inPart.indexOf(step) + 0.5) / inPart.length
          return (
            <div key={p.name} className="zz-progress !mb-0 flex-1">
              <span style={{ width: `${done * 100}%` }} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StepBody({ id, props, goal }: { id: StepId; props: StepProps; goal?: GoalStepProps['goal'] }) {
  const g = goal ? { ...props, goal } : null
  switch (id) {
    case 'company':
      return <CompanyStep {...props} />
    case 'first_goal':
      return <FirstGoalStep {...props} />
    case 'wheel':
      return <WheelStep {...props} />
    case 'goals':
      return <GoalsStep {...props} />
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
    case 'first_time':
      return g && <FirstTimeStep {...g} />
    case 'card':
      return g && <CardStep {...g} />
    case 'stamps':
      return g && <StampsStep {...g} />
    case 'cards':
      return g && <CardsStep {...g} />
  }
}

/** A per-goal step opened without saying which goal. */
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

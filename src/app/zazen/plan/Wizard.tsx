'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  GOAL_STEPS,
  isGoalStep,
  MORE_STEPS,
  PARTS,
  reachableStep,
  settleStep,
  STAMP_STEPS,
  stepBlocker,
  tidyWeeklySteps,
  walkthroughDone,
  walkthroughGoal,
  WALKTHROUGH_STEPS,
} from '../lib/flow'
import { asksFor, currentAsk, lastAsk, neighborAsk, type AskId } from '../lib/asks'
import { goalsToStamp } from '../lib/deck'
import { groupQuestionFor, markAsked, wasAsked } from '../lib/group'
import { fundedGoals, hasAnyProgress, STEP_IDS, updateGoal } from '../lib/plan'
import type { Goal, StepId } from '../lib/types'
import { FADE_OUT_MS, prefersStill } from '../ClickThrough'
import PageTop from '../PageTop'
import { cx, LoadingCard } from '../ui'
import { usePlan } from '../usePlan'
import CardSwap from './CardSwap'
import CreatePage from './CreatePage'
import { GroupScreen, GroupTip } from './GroupQuestion'
import PlanPage from './PlanPage'
import type { GoalStepProps, StepProps } from './stepTypes'
import { HabitsStep, PremortemStep, TargetStep, WorstDayStep } from './steps/BuildSteps'
import AskCard from './steps/Asks'
import { PrioritizeStep, SynergyStep } from './steps/ChooseSteps'
import { CardStep } from './steps/CardStep'
import { DeckStep } from './steps/DeckStep'
import { FirstTimeStep } from './steps/FirstTimeStep'
import { CompanyStep, FirstGoalStep, GoalsStep } from './steps/GatherSteps'
import { answerKey, ReviewStep, type ChangeAnswer } from './steps/ReviewStep'
import { StampCardStep, StampsStep } from './steps/StampSteps'
import { IdentityStep, WhyStep } from './steps/WhySteps'
import { useEnterForNext } from './useEnterForNext'

/** summary: the deck. create: what the next card could be. */
type WizardStepId = StepId | 'summary' | 'create'

/**
 * walkthrough: the first pass, one goal, one step at a time, nothing ahead is reachable.
 * setup: the per-goal steps in a row, for each goal after the first.
 * stamp: break a goal into milestones for its stamp card. Friends go on to it from the goal's cards.
 * more: list other goals, see how they connect, choose what to fund.
 * edit: one step on its own, then straight back to where it was opened.
 */
type Mode = 'walkthrough' | 'setup' | 'stamp' | 'more' | 'edit'

/** The runs that carry on from step to step, kept in the URL as `setup=1`, `stamp=1` or `more=1`. */
const RUNS = { setup: GOAL_STEPS, stamp: STAMP_STEPS, more: MORE_STEPS }
type Run = keyof typeof RUNS

function isStepId(v: string | null): v is StepId {
  return v !== null && (STEP_IDS as string[]).includes(v)
}

interface Place {
  id: WizardStepId
  goalId?: string
  run?: Run
  ask?: AskId
  /** Opened from the page with every answer, so Done goes back to it. */
  detour?: boolean
  /** The question for the group lies over the card. In the URL, so the browser's back button closes it. */
  group?: boolean
  /** On the deck: the card to put on top. */
  card?: string
}

function stepUrl({ id, goalId, run, ask, group, detour, card }: Place): string {
  const q = new URLSearchParams({ step: id })
  if (goalId) q.set('goal', goalId)
  if (run) q.set(run, '1')
  if (ask) q.set('ask', ask)
  if (group) q.set('group', '1')
  if (detour) q.set('from', 'review')
  if (card) q.set('open', card)
  return `/zazen/plan?${q.toString()}`
}

export default function Wizard() {
  return (
    <Suspense fallback={<Frame><LoadingCard /></Frame>}>
      <WizardInner />
    </Suspense>
  )
}

function Frame({
  children,
  header,
  arriving,
  inert,
}: {
  children: ReactNode
  header?: ReactNode
  arriving?: boolean
  /** Something lies over the page. */
  inert?: boolean
}) {
  return (
    <main inert={inert} className={cx('mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8 print:pt-0', arriving && 'zz-arrive')}>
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
  const { ready, plan, today, update } = usePlan()
  const [resumed, setResumed] = useState(false)
  // Read once: the first URL clean-up below drops it, and a reload shouldn't replay the entrance.
  const [arriving] = useState(() => params.get('from') === 'start')
  const cardRef = useRef<HTMLDivElement>(null)
  const shownKey = useRef<string | null>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  useEnterForNext(nextRef)
  // The group question just answered, while it fades away over the next card.
  const [fading, setFading] = useState<string | null>(null)
  useEffect(() => {
    if (fading === null) return
    const timer = setTimeout(() => setFading(null), prefersStill() ? 0 : FADE_OUT_MS)
    return () => clearTimeout(timer)
  }, [fading])

  const walking = !!plan && !walkthroughDone(plan)
  // Old links to the several cards of before open the one card, and links to the answers still find them.
  const renamed = stepParam === 'cards' ? 'card' : stepParam === 'answers' ? 'review' : stepParam
  const asked = renamed !== 'wheel' && isStepId(renamed) ? renamed : null
  const step: StepId | null = plan && walking ? reachableStep(plan, asked) : asked
  const current: WizardStepId = step ?? (stepParam === 'create' ? 'create' : 'summary')

  // Outside the walkthrough, the opening question changes the title of the goal it was opened for.
  const perGoal = !!step && (isGoalStep(step) || (step === 'first_goal' && !walking))
  const runParam = (Object.keys(RUNS) as Run[]).find((run) => params.get(run) === '1')
  let choices = plan ? fundedGoals(plan) : []
  // A stamp card is offered for the goals that have none.
  if (plan && step === 'stamps' && runParam === 'stamp' && !goalParam && goalsToStamp(plan).length > 0) choices = goalsToStamp(plan)
  let goal: Goal | undefined
  if (plan && perGoal) {
    goal = walking
      ? walkthroughGoal(plan)
      : (choices.find((g) => g.id === goalParam) ?? (choices.length === 1 ? choices[0] : undefined))
  }
  // Without a goal there is nothing to run yet: the page asks which one first.
  const running = step && runParam && RUNS[runParam].includes(step) && (goal || runParam === 'more') ? runParam : undefined
  const mode: Mode = walking ? 'walkthrough' : (running ?? 'edit')
  // One answer changed from the page with all of them, then straight back.
  const detour = params.get('from') === 'review'

  // Every run asks one question at a time; an edit shows the whole form.
  const ask = step && mode !== 'edit' && goal ? currentAsk(step, params.get('ask'), goal) : null

  // Keep the URL on the step being shown, so answers typed into it can't move
  // the page along, and a reload or the back button lands in the right place.
  useEffect(() => {
    if (!ready || !plan || stepParam === current) return
    if (walking && !stepParam && hasAnyProgress(plan)) {
      // One-time note after localStorage hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResumed(true)
    }
    window.history.replaceState(null, '', stepUrl({ id: current, goalId: goalParam ?? undefined }))
  }, [ready, plan, stepParam, goalParam, current, walking])

  // A follow-up without the answer it builds on shows the question before it. The
  // URL has to say so too, or the first letter typed there would bring it back.
  const askParam = params.get('ask')
  useEffect(() => {
    if (!ask || !askParam || ask === askParam) return
    const q = new URLSearchParams(params)
    q.set('ask', ask)
    window.history.replaceState(null, '', `/zazen/plan?${q}`)
  }, [ask, askParam, params])

  // Each question is its own page: start at the top, with focus on the new card.
  const pageKey = ready ? `${current}-${goal?.id ?? ''}-${ask ?? ''}` : null
  // Coming back from changing one answer, the page picks up at that answer.
  const changedAnswer = useRef<string | null>(null)
  useEffect(() => {
    if (pageKey === null) return
    const first = shownKey.current === null
    const changed = shownKey.current !== pageKey
    shownKey.current = pageKey
    if (first || !changed) return
    const card = cardRef.current
    if (current === 'review' && changedAnswer.current) {
      const row = card?.querySelector<HTMLElement>(`[data-answer="${changedAnswer.current}"]`)
      changedAnswer.current = null
      if (row) {
        row.scrollIntoView({ block: 'center' })
        row.focus({ preventScroll: true })
        return
      }
    }
    window.scrollTo({ top: 0 })
    if (card && !card.contains(document.activeElement)) card.focus({ preventScroll: true })
  }, [pageKey, current])

  // Backing out of a question for the group returns to the card under it.
  const overCard = params.get('group') === '1'
  const wasOver = useRef(false)
  useEffect(() => {
    const card = cardRef.current
    if (wasOver.current && !overCard && card && !card.contains(document.activeElement)) card.focus({ preventScroll: true })
    wasOver.current = overCard
  }, [overCard])

  if (!ready || !plan || !today) {
    return <Frame arriving={arriving}>{!arriving && <LoadingCard />}</Frame>
  }

  /** `instead` takes the place of this page in the browser's history. */
  function open(place: Place, instead = false) {
    setResumed(false)
    // Not router.push: in a production build it treats every ?step= as the page first
    // loaded and goes nowhere. useSearchParams follows the history API just the same.
    window.history[instead ? 'replaceState' : 'pushState'](null, '', stepUrl(place))
  }

  /** Links inside a step. A setup run stays a setup run while it is on the same goal. */
  function goTo(id: string, goalId?: string) {
    if (id !== 'summary' && !isStepId(id)) return
    open({ id, goalId, run: mode === 'setup' && goalId === goal?.id ? 'setup' : undefined })
  }

  const stepProps: StepProps = { plan, update, today, goTo }

  if (!step) {
    const unstamped = goalsToStamp(plan)
    return (
      <CardSwap cardKey={pageKey ?? ''} cardRef={cardRef}>
        <Frame header={<PageTop plan={plan} tab={current === 'summary' ? 'deck' : undefined} />}>
          <div key={current} ref={cardRef} tabIndex={-1} className="zz-plan outline-none">
            {current === 'create' ? (
              <CreatePage
                plan={plan}
                onGoal={() => open({ id: MORE_STEPS[0], run: 'more' })}
                onStamps={
                  unstamped.length > 0
                    ? () => open({ id: STAMP_STEPS[0], goalId: unstamped.length === 1 ? unstamped[0].id : undefined, run: 'stamp' })
                    : undefined
                }
                onBack={() => open({ id: 'summary' })}
              />
            ) : (
              <PlanPage
                plan={plan}
                update={update}
                startOpen={params.get('open') ?? goalParam ?? undefined}
                onEdit={(goalId) => open({ id: 'review', goalId })}
                onSetUp={(goalId) => open({ id: GOAL_STEPS[0], goalId, run: 'setup' })}
                onCreate={() => open({ id: 'create' })}
                onFund={() => open({ id: 'prioritize' })}
              />
            )}
          </div>
        </Frame>
      </CardSwap>
    )
  }

  const steps: StepId[] = mode === 'walkthrough' ? WALKTHROUGH_STEPS : mode === 'edit' ? [step] : RUNS[mode]
  const index = steps.indexOf(step)
  const nextStep = steps[index + 1]
  const friends = plan.company === 'friends'
  const earlierAsk = ask && goal ? neighborAsk(step, ask, goal, -1, friends) : undefined
  const laterAsk = ask && goal ? neighborAsk(step, ask, goal, 1, friends) : undefined
  // The why is required, but it comes after the question about what to do instead.
  // An edit can leave gaps, but a goal without a title has no card.
  const blocker = (mode === 'edit' && step !== 'first_goal') || ask === 'instead' ? null : stepBlocker(plan, step, goal)

  const run: Run | undefined = mode === 'setup' || mode === 'stamp' || mode === 'more' ? mode : undefined
  const moveTo = (id: StepId, askId?: AskId, instead?: boolean) =>
    open({ id, goalId: run && goal?.id, run, ask: askId }, instead)
  const settingUp = mode === 'walkthrough' || mode === 'setup'
  // The goal has its cards, and friends make one more for stamps.
  const onToStamps = friends && settingUp && step === 'card' && !!goal
  // The first run ends on what the deck is for. After that, runs end on the deck itself.
  const explainDeck = (settingUp || mode === 'stamp') && plan.steps.deck === 'todo'

  // Still asking which goal: nothing has been answered, so there is nothing to record.
  const picking = perGoal && !goal

  // What friends ask each other here. It comes up once, after Next, and then waits behind a "?".
  const about = goal ?? walkthroughGoal(plan)
  const question = friends && (settingUp || mode === 'stamp') && !picking ? groupQuestionFor(step, ask) : undefined
  const askedBefore = !!question && wasAsked(about, question)
  const askGroup = !!question && !!about && !askedBefore && !detour && (question.own || !laterAsk)
  const groupOpen = !!question && params.get('group') === '1'

  function next(instead = false) {
    if (!step || picking) return open({ id: 'summary' })
    if (ask === 'action' && goal) update((p) => tidyWeeklySteps(p, goal.id))
    if (detour) return open({ id: 'review', goalId: goal?.id, run: runParam }, instead)
    if (laterAsk) return moveTo(step, laterAsk, instead)
    update((p) => settleStep(p, step))
    if (nextStep) moveTo(nextStep, undefined, instead)
    else if (onToStamps) open({ id: STAMP_STEPS[0], goalId: goal?.id, run: 'stamp' }, instead)
    else if (explainDeck) open({ id: 'deck' }, instead)
    else open({ id: 'summary', goalId: goal?.id, card: step === 'stamp_card' ? `${goal?.id}-stamps` : undefined }, instead)
  }

  /** From the page with every answer to one of them. In a run it is the question again; later it is the whole form. */
  const change: ChangeAnswer = (id, askId) => {
    changedAnswer.current = answerKey(id, askId)
    open({ id, goalId: goal?.id, run: runParam, ask: mode === 'edit' ? undefined : askId, detour: true })
  }

  function pressNext() {
    if (!step || groupOpen) return
    if (askGroup) open({ id: step, goalId: run && goal?.id, run, ask: ask ?? undefined, group: true })
    else next()
  }

  /** The group has talked. The next card takes the question's place, so Back returns to the answer. */
  function groupDone() {
    if (!question || !about) return
    setFading(question.text)
    update((p) => {
      const now = p.goals.find((g) => g.id === about.id)
      return now ? updateGoal(p, now.id, markAsked(now, question)) : p
    })
    next(true)
  }

  function back() {
    if (step && earlierAsk) return moveTo(step, earlierAsk)
    const prev = steps[index - 1]
    if (prev) moveTo(prev, lastAsk(prev, goal, friends))
    else if (mode === 'stamp' && friends) open({ id: 'card', goalId: goal?.id, run: 'setup' })
    else open({ id: 'summary', goalId: goal?.id })
  }

  // An edit has one way out, Done. The walkthrough's first step has nowhere to go back to.
  const showBack = !detour && (run !== undefined || index > 0)
  const nextLabel = picking
    ? 'Back to your deck'
    : detour || (mode === 'edit' && step !== 'deck')
      ? 'Done'
      : nextStep || laterAsk || onToStamps || explainDeck
        ? 'Next'
        : 'See your deck'

  return (
    <CardSwap cardKey={pageKey ?? ''} cardRef={cardRef}>
      <Frame arriving={arriving} inert={groupOpen && fading === null}>
        {mode === 'more' && <Progress value={index / steps.length} />}
        {mode === 'stamp' && ask && goal && (
          <div className="mb-5">
            <p className="zz-label mb-1.5">Your stamp card</p>
            <Progress value={asksFor(step, goal).indexOf(ask) / asksFor(step, goal).length} />
          </div>
        )}
        {settingUp && !detour && PARTS.some((p) => p.steps.includes(step)) && <PartProgress step={step} steps={steps} />}

        <div className="zz-stack">
          <div key={pageKey} ref={cardRef} tabIndex={-1} className="zz-card zz-swap outline-none">
            {question && askedBefore && <GroupTip text={question.text} />}
            {resumed && (
              <p className="zz-note mb-5" role="status">
                Picking up where you left off.
              </p>
            )}
            {picking ? (
              <PickGoal goals={choices} onPick={(goalId) => open({ id: step, goalId, run: runParam })} onFund={() => goTo('prioritize')} />
            ) : ask && goal ? (
              <AskCard {...stepProps} goal={goal} ask={ask} />
            ) : step === 'review' && goal ? (
              <ReviewStep {...stepProps} goal={goal} finishing={settingUp} onChange={change} />
            ) : (
              <StepBody id={step} props={stepProps} goal={goal} />
            )}
          </div>
        </div>

        <nav className="zz-footer zz-screen-only" aria-label="Step navigation">
          {/* For screen readers only: on screen, the empty box already says it. */}
          {blocker && (
            <p id="zz-blocker" className="sr-only">
              {blocker}
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            {showBack ? (
              <button type="button" className="zz-btn" onClick={back}>
                {index > 0 || earlierAsk || (mode === 'stamp' && friends) ? 'Back' : 'Back to your deck'}
              </button>
            ) : (
              <span />
            )}
            <button
              // Enter does nothing while a goal still has to be picked, or under a question for the group.
              ref={picking || groupOpen ? undefined : nextRef}
              type="button"
              className="zz-btn zz-btn-primary"
              onClick={pressNext}
              disabled={blocker !== null}
              aria-describedby={blocker ? 'zz-blocker' : undefined}
            >
              {nextLabel}
            </button>
          </div>
        </nav>
      </Frame>
      {(groupOpen || fading !== null) && (
        <GroupScreen key={fading ?? question?.text} text={fading ?? question?.text ?? ''} leaving={fading !== null} onDone={groupDone} />
      )}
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
      return <FirstGoalStep {...props} goal={goal} />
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
    case 'stamp_card':
      return g && <StampCardStep {...g} />
    case 'deck':
      return <DeckStep {...props} />
    case 'review':
    case 'wheel':
    case 'cards':
      return null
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

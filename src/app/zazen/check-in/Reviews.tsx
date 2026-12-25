'use client'

import Link from 'next/link'
import { useId, useState, type ReactNode } from 'react'
import { addDays, formatLong, formatMonth, formatShort, monthKey } from '../lib/dates'
import {
  closeTarget,
  keepHabit,
  recordCheckIn,
  replaceHabit,
  ticksInWeek,
  wheelDelta,
} from '../lib/living'
import {
  DEFAULT_AREAS,
  findHabit,
  focusHabit,
  fundedGoals,
  liveHabits,
  newId,
  parkedGoals,
  resizeHabit,
  setFocusHabit,
  swapGoals,
} from '../lib/plan'
import { checkInStatus, nextPeriod, periodDue, periodLastDay, periodStart } from '../lib/periods'
import {
  adjustmentSuggestion,
  describeHabit,
  formatAmount,
  formatFrequency,
  FRICTION,
  FRICTION_CAUSES,
  growOptions,
  hitRate,
  missedTwice,
  shrinkOptions,
} from '../lib/rules'
import type {
  CheckInType,
  DateString,
  Felt,
  FrictionCause,
  HabitReview,
  Target,
  WheelRating,
  ZazenPlan,
} from '../lib/types'
import SizeOptions from '../SizeOptions'
import { Choice, Field, LineField, LineInput, NumberPad } from '../ui'
import type { PlanUpdate } from '../usePlan'
import WheelChart from '../WheelChart'

export interface ReviewProps {
  plan: ZazenPlan
  today: DateString
  update: PlanUpdate
  period: string
}

const now = () => new Date().toISOString()

// ---------- shared pieces ----------

function Section({ title, children, hint }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t-2 border-dashed border-[var(--zz-rule)] pt-6 first:border-t-0 first:pt-0">
      <div>
        <h2 className="zz-label text-lg">{title}</h2>
        {hint && <p className="zz-hint">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

function Saved({ type, plan, today, children }: { type: CheckInType; plan: ZazenPlan; today: DateString; children?: ReactNode }) {
  const next = checkInStatus(plan, type, addDays(today, 1))
  const due = next.state === 'done' ? periodDue(type, nextPeriod(type, next.period), plan.settings) : next.due
  return (
    <div className="space-y-4" role="status">
      <h2 className="zz-title">Saved.</h2>
      <p className="zz-lede">The next one is on {formatLong(due)}.</p>
      {children}
      <div className="flex flex-wrap gap-2">
        <Link href="/zazen" className="zz-btn zz-btn-primary">
          Back to this week
        </Link>
        <Link href="/zazen/deck" className="zz-btn">
          Reread your deck
        </Link>
      </div>
    </div>
  )
}

function Stepper({ value, onChange, label, max = 21 }: { value: number; onChange: (n: number) => void; label: string; max?: number }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" className="zz-btn zz-btn-small w-10" aria-label="One fewer" disabled={value <= 0} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="w-8 text-center text-xl font-bold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="zz-btn zz-btn-small w-10" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  )
}

const FELT: { value: Felt; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'right', label: 'About right' },
  { value: 'hard', label: 'Hard' },
]

// ---------- weekly ----------

export function WeeklyReview({ plan, today, update, period }: ReviewProps) {
  const refs = liveHabits(plan)
  const existing = plan.checkIns.find((c) => c.type === 'weekly' && c.period === period)
  const [draft, setDraft] = useState<Record<string, HabitReview>>(() => {
    const out: Record<string, HabitReview> = {}
    for (const { habit } of refs) {
      out[habit.id] = existing?.habits?.find((r) => r.habitId === habit.id) ?? {
        habitId: habit.id,
        done: ticksInWeek(plan, habit.id, period),
        planned: habit.perWeek,
      }
    }
    return out
  })
  const [answers, setAnswers] = useState<Record<string, string>>(existing?.answers ?? {})
  const [changed, setChanged] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  const earlier = (habitId: string) =>
    plan.checkIns
      .filter((c) => c.type === 'weekly' && c.period < period && c.habits)
      .sort((a, b) => a.period.localeCompare(b.period))
      .flatMap((c) => c.habits!.filter((r) => r.habitId === habitId))

  const setReview = (id: string, patch: Partial<HabitReview>) =>
    setDraft((d) => ({ ...d, [id]: { ...d[id], ...patch } }))

  const missedList = refs.filter(({ habit }) => draft[habit.id] && missedTwice([...earlier(habit.id), draft[habit.id]]))

  if (saved) return <Saved type="weekly" plan={plan} today={today} />

  return (
    <div className="space-y-8">
      <Section
        title="What did you commit to, and how did it go?"
        hint="Count the minimum version too. The counts start from what you ticked this week."
      >
        {refs.length === 0 && <p>No weekly habits yet. Add some in your plan.</p>}
        <ul className="space-y-6">
          {refs.map(({ goal, habit }) => {
            const r = draft[habit.id]
            if (!r) return null
            const series = [...earlier(habit.id), r]
            const suggestion = adjustmentSuggestion(series)
            const twice = missedTwice(series)
            const short = r.done < r.planned
            const friction = r.friction ? FRICTION[r.friction] : null
            const offerShrink = suggestion === 'shrink' || (!!friction?.offerShrink && short)
            const live = findHabit(plan, habit.id)?.habit ?? habit
            return (
              <li key={habit.id} className="zz-subcard space-y-4">
                <div>
                  <p className="zz-hand text-xl leading-snug">{habit.action || 'Unnamed habit'}</p>
                  <p className="zz-hint">
                    For {goal.title}. Planned: {formatFrequency(r.planned)}
                    {habit.amount !== undefined && `, ${formatAmount(habit.amount, habit.unit)} each time`}.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <div className="space-y-1">
                    <p className="zz-label">Times done</p>
                    <Stepper value={r.done} label={`Times done: ${habit.action}`} onChange={(done) => setReview(habit.id, { done })} />
                  </div>
                  <div className="space-y-1">
                    <p className="zz-label">How did it feel?</p>
                    <Choice label="How did it feel?" options={FELT} value={r.felt} onChange={(felt) => setReview(habit.id, { felt })} />
                  </div>
                </div>

                {twice && (
                  <p className="zz-note zz-note-warn">
                    Two weeks in a row at zero. That is a pattern, not bad luck, and the fix is a smaller
                    step, not more willpower.
                  </p>
                )}

                {short && (
                  <div className="space-y-2">
                    <p className="zz-label">What got in the way?</p>
                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What got in the way?">
                      {FRICTION_CAUSES.map((c: FrictionCause) => (
                        <button
                          key={c}
                          type="button"
                          role="radio"
                          aria-checked={r.friction === c}
                          className="zz-chip"
                          onClick={() => setReview(habit.id, { friction: r.friction === c ? undefined : c })}
                        >
                          {FRICTION[c].label}
                        </button>
                      ))}
                    </div>
                    {friction && (
                      <ul className="zz-note list-none space-y-1">
                        {friction.fixes.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {changed[habit.id] ? (
                  <p className="zz-note zz-note-ok">Changed to: {changed[habit.id]}</p>
                ) : (
                  <>
                    {offerShrink && (
                      <div className="space-y-2">
                        <p className="zz-label">Make it smaller so it fits</p>
                        <SizeOptions
                          options={shrinkOptions(live)}
                          empty="It is already as small as it goes. Try a different cue or time instead."
                          onPick={(o) => {
                            update((p) => resizeHabit(p, goal.id, habit.id, o.patch, 'shrink', now(), r.friction ?? 'weekly review'))
                            setChanged((c) => ({ ...c, [habit.id]: describeHabit({ ...live, ...o.patch }) }))
                          }}
                        />
                      </div>
                    )}
                    {suggestion === 'grow' && (
                      <div className="space-y-2">
                        <p className="zz-label">Three easy weeks in a row. Ready for a little more?</p>
                        <SizeOptions
                          options={growOptions(live)}
                          onPick={(o) => {
                            update((p) => resizeHabit(p, goal.id, habit.id, o.patch, 'grow', now(), 'easy streak'))
                            setChanged((c) => ({ ...c, [habit.id]: describeHabit({ ...live, ...o.patch }) }))
                          }}
                        />
                      </div>
                    )}
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title="What did you miss twice?">
        {missedList.length === 0 ? (
          <p className="zz-note zz-note-ok">Nothing missed twice in a row.</p>
        ) : (
          <ul className="zz-note zz-note-warn list-none">
            {missedList.map(({ habit }) => (
              <li key={habit.id}>{habit.action || 'Unnamed habit'}</li>
            ))}
          </ul>
        )}
        <LineField
          label="Anything else that slipped?"
          value={answers.missed}
          multiline
          placeholder="Optional"
          onChange={(missed) => setAnswers((a) => ({ ...a, missed }))}
        />
      </Section>

      <Section
        title="What needs to change?"
        hint="Was it a busy week, or is it working and just needs more time? Fitness, learning and building things show results late. Showing up is the result for now."
      >
        <LineField
          label="One change for next week"
          value={answers.change}
          multiline
          placeholder="Lay out running clothes on Monday night"
          onChange={(change) => setAnswers((a) => ({ ...a, change }))}
        />
      </Section>

      <button
        type="button"
        className="zz-btn zz-btn-primary"
        onClick={() => {
          update((p) =>
            recordCheckIn(p, {
              id: existing?.id ?? newId(),
              type: 'weekly',
              period,
              completedAt: now(),
              habits: Object.values(draft),
              answers,
            }),
          )
          setSaved(true)
          window.scrollTo({ top: 0 })
        }}
      >
        Finish the review
      </button>
    </div>
  )
}

// ---------- monthly ----------

type MonthDecision = 'keep' | 'adjust' | 'replace'

export function MonthlyReview({ plan, today, update, period }: ReviewProps) {
  const focus = focusHabit(plan, period)
  const nextMonth = monthKey(addDays(periodLastDay('monthly', period), 1))
  const nextFocus = focusHabit(plan, nextMonth)
  const existing = plan.checkIns.find((c) => c.type === 'monthly' && c.period === period)
  const [decision, setDecision] = useState<MonthDecision | undefined>(existing?.answers.decision as MonthDecision | undefined)
  const [replacement, setReplacement] = useState('')
  const [done, setDone] = useState<string | null>(null)
  const [noticed, setNoticed] = useState(existing?.answers.noticed ?? '')
  const [saved, setSaved] = useState(false)

  const monthStart = periodStart('monthly', period)
  const monthEnd = periodLastDay('monthly', period)
  const monthReviews = focus
    ? plan.checkIns
        .filter((c) => c.type === 'weekly' && c.period >= addDays(monthStart, -6) && c.period <= monthEnd && c.habits)
        .flatMap((c) => c.habits!.filter((r) => r.habitId === focus.habit.id))
    : []
  const rate = hitRate(monthReviews, monthReviews.length || 1)

  const risks = fundedGoals(plan).flatMap((g) =>
    g.premortem.filter((e) => e.failure.trim()).map((e) => ({ goal: g, entry: e })),
  ).sort((a, b) => Number(!!b.entry.biggest) - Number(!!a.entry.biggest))

  if (saved) return <Saved type="monthly" plan={plan} today={today} />

  return (
    <div className="space-y-8">
      <Section title={`Your focus habit for ${formatMonth(period)}`}>
        {!focus ? (
          <p className="zz-hint">No focus habit was set for {formatMonth(period)}. Pick one for next month below.</p>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="zz-hand text-xl leading-snug">{describeHabit(focus.habit)}</p>
              <p className="zz-hint">
                For {focus.goal.title}.{' '}
                {rate === null
                  ? 'No weekly reviews logged for it this month.'
                  : `You kept ${Math.round(rate * 100)}% of it across ${monthReviews.length} weekly review${monthReviews.length === 1 ? '' : 's'}.`}
              </p>
            </div>
            <Choice
              label="Keep, adjust or replace?"
              options={[
                { value: 'keep', label: 'Keep it', hint: 'It works. Another month makes it stick.' },
                { value: 'adjust', label: 'Adjust it', hint: 'Right habit, wrong size.' },
                { value: 'replace', label: 'Replace it', hint: 'It is not the habit that solves the problem.' },
              ]}
              value={decision}
              onChange={setDecision}
              stacked
            />
            {done && <p className="zz-note zz-note-ok">{done}</p>}
            {decision === 'adjust' && !done && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="zz-label">Smaller</p>
                  <SizeOptions
                    options={shrinkOptions(focus.habit)}
                    empty="Already as small as it goes."
                    onPick={(o) => {
                      update((p) => resizeHabit(p, focus.goal.id, focus.habit.id, o.patch, 'shrink', now(), 'monthly check-in'))
                      setDone(`Changed to: ${describeHabit({ ...focus.habit, ...o.patch })}`)
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <p className="zz-label">Bigger</p>
                  <SizeOptions
                    options={growOptions(focus.habit)}
                    onPick={(o) => {
                      update((p) => resizeHabit(p, focus.goal.id, focus.habit.id, o.patch, 'grow', now(), 'monthly check-in'))
                      setDone(`Changed to: ${describeHabit({ ...focus.habit, ...o.patch })}`)
                    }}
                  />
                </div>
              </div>
            )}
            {decision === 'replace' && !done && (
              <form
                className="flex items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!replacement.trim()) return
                  update((p) => replaceHabit(p, focus.goal.id, focus.habit.id, replacement, now()))
                  setDone(`Replaced with: ${replacement.trim()}. Set its size and worst-day version in your plan.`)
                }}
              >
                <LineInput
                  aria-label="The new habit"
                  value={replacement}
                  placeholder="The habit that would solve it"
                  onChange={(e) => setReplacement(e.target.value)}
                />
                <button type="submit" className="zz-btn zz-btn-small" disabled={!replacement.trim()}>
                  Replace
                </button>
              </form>
            )}
          </div>
        )}
      </Section>

      <Section
        title={`Pick the focus for ${formatMonth(nextMonth)}`}
        hint="Look at what could still sink a goal, then choose the one habit that guards against it."
      >
        {risks.length > 0 && (
          <ul className="space-y-1">
            {risks.map(({ goal, entry }) => (
              <li key={entry.id} className="zz-note">
                <span className="zz-hand">{entry.failure}</span>
                <span className="zz-hint">
                  {goal.title}
                  {entry.biggest ? ', marked as the biggest risk' : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div role="radiogroup" aria-label={`Focus habit for ${formatMonth(nextMonth)}`} className="flex flex-col gap-2">
          {liveHabits(plan).map(({ goal, habit }) => (
            <button
              key={habit.id}
              type="button"
              role="radio"
              aria-checked={nextFocus?.habit.id === habit.id}
              className="zz-chip w-full"
              onClick={() =>
                update((p) => setFocusHabit(p, nextFocus?.habit.id === habit.id ? null : habit.id, nextMonth))
              }
            >
              <span>
                <span className="block">{habit.action || 'Unnamed habit'}, {formatFrequency(habit.perWeek)}</span>
                <span className="zz-hint font-normal">{goal.title}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Anything you noticed this month?">
        <LineField label="Notes (optional)" value={noticed} multiline onChange={setNoticed} />
      </Section>

      <button
        type="button"
        className="zz-btn zz-btn-primary"
        onClick={() => {
          update((p) => {
            let q = p
            if (focus && decision === 'keep') q = keepHabit(q, focus.goal.id, focus.habit.id, now(), 'monthly check-in')
            return recordCheckIn(q, {
              id: existing?.id ?? newId(),
              type: 'monthly',
              period,
              completedAt: now(),
              answers: { ...(decision ? { decision } : {}), noticed },
            })
          })
          setSaved(true)
          window.scrollTo({ top: 0 })
        }}
      >
        Finish the check-in
      </button>
    </div>
  )
}

// ---------- quarterly ----------

type Result = NonNullable<Target['result']>

const RESULTS: { value: Result; label: string }[] = [
  { value: 'hit', label: 'Hit it' },
  { value: 'partly', label: 'Partly' },
  { value: 'missed', label: 'Missed' },
]

export function QuarterlyReview({ plan, today, update, period }: ReviewProps) {
  const ids = useId()
  const goals = fundedGoals(plan)
  const existing = plan.checkIns.find((c) => c.type === 'quarterly' && c.period === period)
  const [results, setResults] = useState<Record<string, Result>>({})
  const [nexts, setNexts] = useState<Record<string, Target>>(() => {
    const out: Record<string, Target> = {}
    for (const g of goals) {
      out[g.id] = { text: '', due: addDays(g.target?.due ?? periodLastDay('quarterly', period), 90) }
    }
    return out
  })
  const [learned, setLearned] = useState(existing?.answers.learned ?? '')
  const [saved, setSaved] = useState(false)

  if (saved) {
    return (
      <Saved type="quarterly" plan={plan} today={today}>
        <p>
          New targets deserve a fresh pre-mortem: imagine they failed, and plan for why.{' '}
          <Link href="/zazen/plan?step=premortem" className="underline">
            Run the pre-mortem
          </Link>
        </p>
      </Saved>
    )
  }

  return (
    <div className="space-y-8">
      <Section title="How did each 90-day target go?" hint="Partly is a real answer. So is missed: it tells you the next target needs to be smaller.">
        <ul className="space-y-6">
          {goals.map((g) => (
            <li key={g.id} className="zz-subcard space-y-4">
              <p className="zz-hand text-xl leading-snug">{g.title}</p>
              {g.target ? (
                <>
                  <p>
                    <span className="font-bold">Target: </span>
                    {g.target.text}
                    {g.target.amount !== undefined && ` (${formatAmount(g.target.amount, g.target.unit)})`}, by{' '}
                    {formatShort(g.target.due)}
                  </p>
                  <Choice
                    label={`Result for ${g.title}`}
                    options={RESULTS}
                    value={results[g.id]}
                    onChange={(r) => setResults((x) => ({ ...x, [g.id]: r }))}
                  />
                  {results[g.id] && (
                    <div className="space-y-3">
                      <LineField
                        label="Your next 90-day target"
                        value={nexts[g.id]?.text}
                        placeholder="Something you can check"
                        onChange={(text) => setNexts((x) => ({ ...x, [g.id]: { ...x[g.id], text } }))}
                      />
                      <div className="flex flex-wrap gap-4">
                        <Field label="A number (optional)" htmlFor={`${ids}-${g.id}-amt`}>
                          <div className="flex items-end gap-2">
                            <LineInput
                              id={`${ids}-${g.id}-amt`}
                              inputMode="decimal"
                              className="w-24"
                              value={nexts[g.id]?.amount ?? ''}
                              onChange={(e) => {
                                const n = Number(e.target.value)
                                setNexts((x) => ({
                                  ...x,
                                  [g.id]: { ...x[g.id], amount: e.target.value && Number.isFinite(n) ? n : undefined },
                                }))
                              }}
                            />
                            <LineInput
                              aria-label="Unit"
                              className="w-24"
                              value={nexts[g.id]?.unit ?? g.target.unit ?? ''}
                              onChange={(e) => setNexts((x) => ({ ...x, [g.id]: { ...x[g.id], unit: e.target.value || undefined } }))}
                            />
                          </div>
                        </Field>
                        <Field label="By" htmlFor={`${ids}-${g.id}-due`}>
                          <input
                            id={`${ids}-${g.id}-due`}
                            type="date"
                            className="zz-small-input"
                            value={nexts[g.id]?.due}
                            onChange={(e) => e.target.value && setNexts((x) => ({ ...x, [g.id]: { ...x[g.id], due: e.target.value } }))}
                          />
                        </Field>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="zz-hint">
                  No 90-day target yet.{' '}
                  <Link href={`/zazen/plan?step=target&goal=${g.id}`} className="underline">
                    Set one
                  </Link>
                </p>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="What did this quarter teach you?">
        <LineField label="Notes (optional)" value={learned} multiline onChange={setLearned} />
      </Section>

      <button
        type="button"
        className="zz-btn zz-btn-primary"
        onClick={() => {
          update((p) => {
            let q = p
            for (const [goalId, result] of Object.entries(results)) {
              const g = q.goals.find((x) => x.id === goalId)
              const next = nexts[goalId]
              q = closeTarget(q, goalId, result, next ? { ...next, unit: next.unit ?? g?.target?.unit } : undefined)
            }
            return recordCheckIn(q, {
              id: existing?.id ?? newId(),
              type: 'quarterly',
              period,
              completedAt: now(),
              answers: { learned, ...Object.fromEntries(Object.entries(results).map(([k, v]) => [`result:${k}`, v])) },
            })
          })
          setSaved(true)
          window.scrollTo({ top: 0 })
        }}
      >
        Finish the reset
      </button>
    </div>
  )
}

// ---------- half-year ----------

type HalfDecision = 'keep' | 'shrink' | 'swap'

export function HalfYearReview({ plan, today, update, period }: ReviewProps) {
  const base = plan.wheel[0]
  const existing = plan.checkIns.find((c) => c.type === 'halfyear' && c.period === period)
  const [ratings, setRatings] = useState<WheelRating[]>(() =>
    (base?.ratings ?? DEFAULT_AREAS.map((area) => ({ area, score: 0 }))).map((r) => ({ area: r.area, score: 0 })),
  )
  const [decisions, setDecisions] = useState<Record<string, HalfDecision>>({})
  const [swapIn, setSwapIn] = useState<Record<string, string>>({})
  const [changed, setChanged] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState(existing?.answers.notes ?? '')
  const [saved, setSaved] = useState<string[] | null>(null)

  const goals = fundedGoals(plan)
  const shelf = parkedGoals(plan)
  const deltas = base ? wheelDelta(base.ratings, ratings) : []
  const grew = deltas.filter((d) => d.delta > 0)
  const dropped = deltas.filter((d) => d.delta < 0)
  const scored = ratings.filter((r) => r.score > 0).length

  if (saved) {
    return (
      <Saved type="halfyear" plan={plan} today={today}>
        {saved.length > 0 && (
          <div className="space-y-2">
            <p>The goals you swapped in need a why, a target and habits:</p>
            <ul className="space-y-1">
              {saved.map((id) => {
                const g = plan.goals.find((x) => x.id === id)
                return (
                  <li key={id}>
                    <Link href={`/zazen/plan?step=why&goal=${id}&setup=1`} className="zz-hand text-lg underline">
                      {g?.title ?? 'New goal'}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </Saved>
    )
  }

  return (
    <div className="space-y-8">
      <Section
        title="Score each part of your life again"
        hint="From scratch, on gut feel, before looking back. The dashed shape is where you started."
      >
        <div className="grid gap-8 md:grid-cols-[1fr_15rem] md:items-start">
          <ul className="space-y-4">
            {ratings.map((r, i) => (
              <li key={r.area} className="space-y-2">
                <p className="font-bold">{r.area}</p>
                <NumberPad
                  from={1}
                  to={10}
                  label={`Score for ${r.area}`}
                  value={r.score || undefined}
                  onChange={(score) => setRatings((rs) => rs.map((x, j) => (j === i ? { ...x, score } : x)))}
                />
              </li>
            ))}
          </ul>
          <div className="space-y-3 md:sticky md:top-6">
            <WheelChart ratings={ratings} baseline={base?.ratings} />
            {scored > 0 && base && (
              <div className="space-y-2">
                {grew.length > 0 && (
                  <p className="zz-note zz-note-ok">
                    Grew: {grew.map((d) => `${d.area} (${d.before} to ${d.after})`).join(', ')}. That is the system working.
                  </p>
                )}
                {dropped.length > 0 && (
                  <p className="zz-note zz-note-warn">
                    Dropped: {dropped.map((d) => `${d.area} (${d.before} to ${d.after})`).join(', ')}. Better to see it now than in December.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section title="Is your focus still right?" hint="Each goal gets a decision. No guilt: the plan changes because your life changed.">
        <ul className="space-y-6">
          {goals.map((g) => {
            const d = decisions[g.id]
            return (
              <li key={g.id} className="zz-subcard space-y-3">
                <p className="zz-hand text-xl leading-snug">{g.title}</p>
                <Choice
                  label={`Decision for ${g.title}`}
                  options={[
                    { value: 'keep', label: 'Keep' },
                    { value: 'shrink', label: 'Shrink' },
                    { value: 'swap', label: 'Swap', hint: shelf.length ? undefined : 'Nothing on the shelf yet' },
                  ]}
                  value={d}
                  onChange={(v) => setDecisions((x) => ({ ...x, [g.id]: v }))}
                />
                {d === 'shrink' &&
                  g.habits
                    .filter((h) => !h.retiredAt)
                    .map((h) =>
                      changed[h.id] ? (
                        <p key={h.id} className="zz-note zz-note-ok">Changed to: {changed[h.id]}</p>
                      ) : (
                        <div key={h.id} className="space-y-2">
                          <p className="zz-label">{describeHabit(h)}</p>
                          <SizeOptions
                            options={shrinkOptions(h)}
                            empty="Already as small as it goes."
                            onPick={(o) => {
                              update((p) => resizeHabit(p, g.id, h.id, o.patch, 'shrink', now(), 'half-year look back'))
                              setChanged((c) => ({ ...c, [h.id]: describeHabit({ ...h, ...o.patch }) }))
                            }}
                          />
                        </div>
                      ),
                    )}
                {d === 'swap' && shelf.length > 0 && (
                  <label className="block space-y-1">
                    <span className="zz-label">Swap in</span>
                    <select
                      className="zz-select w-full"
                      value={swapIn[g.id] ?? ''}
                      onChange={(e) => setSwapIn((x) => ({ ...x, [g.id]: e.target.value }))}
                    >
                      <option value="">Choose a goal from the shelf</option>
                      {shelf
                        .filter((s) => !Object.entries(swapIn).some(([k, v]) => k !== g.id && v === s.id))
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title="Notes for the second half (optional)">
        <LineField label="Notes" value={notes} multiline onChange={setNotes} />
      </Section>

      <button
        type="button"
        className="zz-btn zz-btn-primary"
        onClick={() => {
          const swaps = Object.entries(swapIn).filter(([out, inn]) => inn && decisions[out] === 'swap')
          const snapshot = { takenAt: now(), ratings }
          update((p) => {
            let q: ZazenPlan = { ...p, wheel: scored > 0 ? (p.wheel.length ? [...p.wheel, snapshot] : [snapshot]) : p.wheel }
            for (const [out, inn] of swaps) q = swapGoals(q, out, inn)
            return recordCheckIn(q, {
              id: existing?.id ?? newId(),
              type: 'halfyear',
              period,
              completedAt: now(),
              answers: { notes, ...Object.fromEntries(Object.entries(decisions).map(([k, v]) => [`decision:${k}`, v])) },
            })
          })
          setSaved(swaps.map(([, inn]) => inn))
          window.scrollTo({ top: 0 })
        }}
      >
        Finish the look back
      </button>
    </div>
  )
}

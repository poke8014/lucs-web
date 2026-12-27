'use client'

import { useId } from 'react'
import { formatLong, formatMonth } from '../../lib/dates'
import { EXAMPLES } from '../../lib/examples'
import {
  activeHabits,
  defaultTargetDue,
  focusHabit,
  focusMonthFor,
  newHabit,
  newId,
  resizeHabit,
  setFocusHabit,
  updateGoal,
  updateHabit,
} from '../../lib/plan'
import {
  CONFIDENCE_LINE,
  confidenceVerdict,
  describeHabit,
  formatAmount,
  formatFrequency,
  shrinkOptions,
  targetFollowsHabit,
} from '../../lib/rules'
import type { Goal, Habit, Milestone, PremortemEntry, Target } from '../../lib/types'
import SizeOptions from '../../SizeOptions'
import { CardHead, Field, LineField, LineInput, LineText, NumberPad } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

export function parseAmount(v: string): number | undefined {
  if (!v.trim()) return undefined
  const n = Number(v.replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

// ---------- 90-day target ----------

export function TargetStep({ goal, plan, update }: GoalStepProps) {
  const ids = useId()
  const target: Target = goal.target ?? { text: '', due: defaultTargetDue(plan) }
  const setTarget = (patch: Partial<Target>) =>
    update((p) => updateGoal(p, goal.id, { target: { ...target, ...patch } }))

  const setMilestones = (milestones: Milestone[]) =>
    update((p) => updateGoal(p, goal.id, { milestones }))

  return (
    <>
      <CardHead
        subject={goal.title}
        title="Where will this be in 90 days?"
        lede="A whole year away is easy to wave off. Ninety days is close enough to picture a real plan. Make it something you can check."
      />
      <div className="space-y-6">
        <LineField
          label="Your 90-day target"
          value={target.text}
          placeholder={EXAMPLES.target}
          onChange={(text) => setTarget({ text })}
        />
        <div className="flex flex-wrap gap-4">
          <Field label="A number to check (optional)" htmlFor={`${ids}-amt`}>
            <div className="flex items-end gap-2" data-examples-together="">
              <LineInput
                id={`${ids}-amt`}
                inputMode="decimal"
                className="w-28"
                value={target.amount ?? ''}
                placeholder={EXAMPLES.number}
                onChange={(e) => setTarget({ amount: parseAmount(e.target.value) })}
              />
              <LineInput
                aria-label="Unit"
                className="w-28"
                value={target.unit ?? ''}
                placeholder={EXAMPLES.unit}
                maxLength={16}
                onChange={(e) => setTarget({ unit: e.target.value || undefined })}
              />
            </div>
          </Field>
          <Field label="By" htmlFor={`${ids}-due`}>
            <input
              id={`${ids}-due`}
              type="date"
              className="zz-small-input"
              value={target.due}
              min={plan.startDate}
              onChange={(e) => e.target.value && setTarget({ due: e.target.value })}
            />
          </Field>
        </div>

        <div className="space-y-2 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
          <p className="zz-label">Milestones for the rest of {plan.year}</p>
          <p className="zz-hint">
            Checkpoints after this target. Rough is fine; the quarterly check-in revisits them.
          </p>
          <ul className="space-y-3">
            {goal.milestones.map((m, i) => (
              <li key={m.id} className="flex flex-wrap items-end gap-2">
                <LineText
                  aria-label={`Milestone ${i + 1}`}
                  className="min-w-[12rem] flex-1"
                  value={m.title}
                  maxLength={140}
                  onChange={(e) =>
                    setMilestones(
                      goal.milestones.map((x) => (x.id === m.id ? { ...x, title: e.target.value } : x)),
                    )
                  }
                />
                <input
                  type="date"
                  aria-label={`Milestone ${i + 1} date`}
                  className="zz-small-input"
                  value={m.due ?? ''}
                  min={plan.startDate}
                  onChange={(e) =>
                    setMilestones(
                      goal.milestones.map((x) =>
                        x.id === m.id ? { ...x, due: e.target.value || undefined } : x,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  className="zz-x"
                  aria-label={`Remove milestone ${i + 1}`}
                  onClick={() => setMilestones(goal.milestones.filter((x) => x.id !== m.id))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="zz-btn zz-btn-small"
            onClick={() => setMilestones([...goal.milestones, { id: newId(), title: '' }])}
          >
            Add a milestone
          </button>
        </div>
      </div>
    </>
  )
}

// ---------- weekly habits ----------

/** The 80% check, with smaller versions to pick from when it comes out low. */
export function ConfidenceCheck({
  goal,
  habit,
  update,
  id,
  label,
}: {
  goal: Goal
  habit: Habit
  update: GoalStepProps['update']
  id?: string
  label?: string
}) {
  const verdict = confidenceVerdict(habit.confidence)
  const options = shrinkOptions(habit)
  const follows = targetFollowsHabit(goal, habit)
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <input
          id={id}
          aria-label={label}
          type="range"
          min={0}
          max={100}
          step={10}
          className="zz-range"
          value={habit.confidence ?? 50}
          aria-valuetext={habit.confidence === undefined ? 'Not rated yet' : `${habit.confidence}%`}
          onChange={(e) => update((p) => updateHabit(p, goal.id, habit.id, { confidence: Number(e.target.value) }))}
        />
        <span className="w-16 shrink-0 text-right font-bold tabular-nums">
          {habit.confidence === undefined ? 'unrated' : `${habit.confidence}%`}
        </span>
      </div>
      {verdict === 'ok' && (
        <p className="zz-note zz-note-ok">That is a plan you can keep.</p>
      )}
      {verdict === 'shrink' && (
        <div className="space-y-2">
          <p className="zz-note zz-note-warn">
            Below {CONFIDENCE_LINE}%. A smaller habit you keep beats a big one you drop in
            February. Pick a smaller version, then rate it again.
            {follows && ' Your 90-day target shrinks to match.'}
          </p>
          <SizeOptions
            options={options}
            empty="Nothing smaller to offer yet. Lower the amount or the days, or set a minimum version on the next step."
            onPick={(o) =>
              update((p) =>
                resizeHabit(p, goal.id, habit.id, o.patch, 'shrink', new Date().toISOString(), '80% check'),
              )
            }
          />
        </div>
      )}
    </div>
  )
}

function HabitEditor({
  goal,
  habit,
  index,
  update,
}: {
  goal: Goal
  habit: Habit
  index: number
  update: GoalStepProps['update']
}) {
  const ids = useId()
  const set = (patch: Partial<Habit>) => update((p) => updateHabit(p, goal.id, habit.id, patch))

  return (
    <li className="zz-subcard space-y-5">
      <div className="flex items-start justify-between gap-2">
        <p className="zz-label">Habit {index + 1}</p>
        <button
          type="button"
          className="zz-btn zz-btn-quiet zz-btn-small"
          onClick={() =>
            update((p) =>
              updateGoal(p, goal.id, { habits: goal.habits.filter((h) => h.id !== habit.id) }),
            )
          }
        >
          Remove
        </button>
      </div>
      <LineField
        label="What will you do?"
        value={habit.action}
        placeholder={EXAMPLES.habit}
        onChange={(action) => set({ action })}
      />
      <Field label="How much each time (optional)" htmlFor={`${ids}-amt`}>
        <div className="flex items-end gap-2" data-examples-together="">
          <LineInput
            id={`${ids}-amt`}
            inputMode="decimal"
            className="w-24"
            value={habit.amount ?? ''}
            placeholder={EXAMPLES.habitAmount}
            onChange={(e) => set({ amount: parseAmount(e.target.value) })}
          />
          <LineInput
            aria-label="Unit"
            className="w-28"
            value={habit.unit ?? ''}
            placeholder={EXAMPLES.habitUnit}
            maxLength={16}
            onChange={(e) => set({ unit: e.target.value || undefined })}
          />
        </div>
      </Field>
      <div className="space-y-2">
        <p className="zz-label">How many times a week?</p>
        <NumberPad
          from={1}
          to={7}
          label="Times a week"
          value={habit.perWeek}
          onChange={(perWeek) => set({ perWeek })}
        />
      </div>
      <LineField
        label="When and where?"
        hint="Tie it to something that already happens."
        value={habit.cue}
        placeholder={EXAMPLES.cue}
        onChange={(cue) => set({ cue: cue || undefined })}
      />
      <LineField
        label="How could it be enjoyable?"
        value={habit.enjoyment}
        placeholder={EXAMPLES.enjoyment}
        onChange={(enjoyment) => set({ enjoyment: enjoyment || undefined })}
      />
      <LineField
        label="What will you earn for doing it?"
        value={habit.reward}
        placeholder={EXAMPLES.reward}
        onChange={(reward) => set({ reward: reward || undefined })}
      />

      <div className="space-y-2 rounded bg-[var(--zz-ink-soft)]/40 p-3">
        <label className="zz-label" htmlFor={`${ids}-conf`}>
          Looking at your calendar, money and energy right now, how sure are you that you will do
          this every week?
        </label>
        <ConfidenceCheck goal={goal} habit={habit} update={update} id={`${ids}-conf`} />
      </div>
      {habit.history.length > 0 && (
        <p className="zz-hint">
          Was: {habit.history[habit.history.length - 1].from}
        </p>
      )}
    </li>
  )
}

export function HabitsStep({ goal, update }: GoalStepProps) {
  const habits = activeHabits(goal)
  return (
    <>
      <CardHead
        subject={goal.title}
        title="What will you do each week?"
        lede="Only things fully in your control. You can't decide the result, but you can decide whether you showed up."
      />
      {goal.target?.text && (
        <p className="zz-hint mb-5">
          Toward: {goal.target.text}
          {goal.target.amount !== undefined && `, ${formatAmount(goal.target.amount, goal.target.unit)}`} by{' '}
          {formatLong(goal.target.due)}
        </p>
      )}
      <ul className="space-y-5">
        {habits.map((h, i) => (
          <HabitEditor key={h.id} goal={goal} habit={h} index={i} update={update} />
        ))}
      </ul>
      {habits.length >= 3 && (
        <p className="zz-hint mt-4">Three is plenty for one goal. More usually means none stick.</p>
      )}
      <button
        type="button"
        className="zz-btn mt-5"
        onClick={() => update((p) => updateGoal(p, goal.id, { habits: [...goal.habits, newHabit()] }))}
      >
        {habits.length === 0 ? 'Add a habit' : 'Add another habit'}
      </button>
    </>
  )
}

// ---------- worst day ----------

export function WorstDayStep({ goal, update, goTo }: GoalStepProps) {
  const habits = activeHabits(goal)
  return (
    <>
      <CardHead
        subject={goal.title}
        title="What is the smallest version that still counts?"
        lede="Decide it now, while you are rested. On a terrible day (bad sleep, a deadline, a sick kid) you switch to it without having to think."
      />
      {habits.length === 0 ? (
        <div className="space-y-3">
          <p>This goal has no weekly habits yet.</p>
          <button type="button" className="zz-btn" onClick={() => goTo('habits', goal.id)}>
            Add a habit
          </button>
        </div>
      ) : (
        <ul className="space-y-6">
          {habits.map((h) => (
            <li key={h.id}>
              <LineField
                label={describeHabit(h)}
                value={h.minimumVersion}
                placeholder={h.amount !== undefined ? `A much smaller amount, like ${Math.max(1, Math.round(h.amount / 5))}` : EXAMPLES.minimum}
                onChange={(minimumVersion) =>
                  update((p) => updateHabit(p, goal.id, h.id, { minimumVersion }))
                }
              />
            </li>
          ))}
        </ul>
      )}
      <p className="zz-note mt-6">
        Never miss twice. One missed day changes nothing. Two in a row is the start of a new habit,
        just not the one you wanted. The small version keeps the chain.
      </p>
    </>
  )
}

// ---------- pre-mortem ----------

const KINDS = [
  'Something in you: energy, fear, motivation',
  'Something you did or didn’t do: skipped, overcommitted',
  'Something outside your control: work, family, money',
]

export function PremortemStep({ goal, plan, update, today }: GoalStepProps) {
  const due = goal.target?.due ?? defaultTargetDue(plan)
  const entries = goal.premortem
  const set = (premortem: PremortemEntry[]) => update((p) => updateGoal(p, goal.id, { premortem }))
  const month = focusMonthFor(plan, today)
  const focus = focusHabit(plan, month)
  const biggest = entries.find((e) => e.biggest)
  const habits = activeHabits(goal)

  return (
    <>
      <CardHead
        subject={goal.title}
        title={`It is ${formatLong(due)}, and this goal fell apart. What happened?`}
        lede="Picture the failure in detail, then plan for it. A fear you can name is a fear you can plan around."
      />
      <ul className="zz-hint mb-5 list-disc space-y-0.5 pl-5">
        {KINDS.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
      <ol className="space-y-5">
        {entries.map((e, i) => (
          <li key={e.id} className="zz-subcard space-y-4">
            <div className="flex items-end gap-2">
              <LineText
                aria-label={`What went wrong, ${i + 1}`}
                value={e.failure}
                maxLength={200}
                placeholder={EXAMPLES.risk}
                onChange={(ev) =>
                  set(entries.map((x) => (x.id === e.id ? { ...x, failure: ev.target.value } : x)))
                }
              />
              <button
                type="button"
                className="zz-x"
                aria-label={`Remove reason ${i + 1}`}
                onClick={() => set(entries.filter((x) => x.id !== e.id))}
              >
                ×
              </button>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:gap-2">
              <span className="shrink-0 text-[0.95rem] font-bold sm:pb-1.5">If that happens, I will</span>
              <LineText
                aria-label={`If that happens, I will (${i + 1})`}
                value={e.ifThen ?? ''}
                maxLength={200}
                placeholder={EXAMPLES.response}
                onChange={(ev) =>
                  set(entries.map((x) => (x.id === e.id ? { ...x, ifThen: ev.target.value } : x)))
                }
              />
            </div>
            <button
              type="button"
              className="zz-chip"
              role="radio"
              aria-checked={!!e.biggest}
              onClick={() => set(entries.map((x) => ({ ...x, biggest: x.id === e.id })))}
            >
              This is the biggest risk
            </button>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="zz-btn mt-5"
        onClick={() => set([...entries, { id: newId(), failure: '' }])}
      >
        {entries.length === 0 ? 'Name a reason' : 'Name another reason'}
      </button>

      {biggest && (
        <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
          <h2 className="zz-label text-lg">Your focus for {formatMonth(month)}</h2>
          <p className="zz-hint">
            Pick the one habit that guards against &ldquo;{biggest.failure || 'the biggest risk'}&rdquo; and
            practice it for the whole month. One focus at a time, across all your goals; the
            monthly check-in picks the next one.
          </p>
          {habits.length === 0 ? (
            <p className="zz-hint">Add a habit to this goal first.</p>
          ) : (
            <div role="radiogroup" aria-label="Focus habit" className="flex flex-col gap-2">
              {habits.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  role="radio"
                  aria-checked={h.focusMonth === month}
                  className="zz-chip w-full"
                  onClick={() =>
                    update((p) => setFocusHabit(p, h.focusMonth === month ? null : h.id, month))
                  }
                >
                  {h.action || 'Unnamed habit'}, {formatFrequency(h.perWeek)}
                </button>
              ))}
            </div>
          )}
          {focus && focus.goal.id !== goal.id && (
            <p className="zz-note">
              Right now the focus is &ldquo;{focus.habit.action}&rdquo; from{' '}
              <span className="zz-hand">{focus.goal.title}</span>. Choosing one here replaces it.
            </p>
          )}
        </section>
      )}
    </>
  )
}


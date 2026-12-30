'use client'

import Link from 'next/link'
import { useState } from 'react'
import { stepCards } from '../lib/card'
import { cardNumber, DEFAULT_PER_WEEK, liveHabits, newHabit, replaceHabit, resizeHabit } from '../lib/plan'
import { describeHabit, FRICTION, FRICTION_CAUSES, growOptions, shrinkOptions, type SizeOption } from '../lib/rules'
import type { FrictionCause, Goal, Habit } from '../lib/types'
import PageTop from '../PageTop'
import StepLink from '../StepLink'
import SizeOptions from '../SizeOptions'
import { Choice, LineField, LineInput, LoadingCard, NumberPad } from '../ui'
import { usePlan, type PlanUpdate } from '../usePlan'

type Reason = FrictionCause | 'too_easy'

const REASONS: { value: Reason; label: string }[] = [
  ...FRICTION_CAUSES.map((value) => ({ value, label: FRICTION[value].label })),
  { value: 'too_easy', label: 'It is too easy now' },
]

interface Change {
  to: string
  /** It had become too easy, so nothing went wrong. */
  easier: boolean
  goalId?: string
  /** The step that changed. Missing for a new one, which goes last. */
  habitId?: string
}

/** For when a plan stops fitting. Asks what is wrong now; keeps no record of how things went. */
export default function ChangeView() {
  const { ready, plan, update } = usePlan()
  const [picked, setPicked] = useState<string>()
  const [changed, setChanged] = useState<Change | null>(null)
  // Copied off a paper card when this browser has no plan. Never saved.
  const [copied, setCopied] = useState<Habit>(() => ({ ...newHabit(), id: 'copied' }))
  const habits = plan ? liveHabits(plan).filter(({ habit }) => habit.action.trim()) : []
  const current = habits.length === 1 ? habits[0] : habits.find(({ habit }) => habit.id === picked)
  const changedGoal = plan?.goals.find((g) => g.id === changed?.goalId)
  const newCard = changedGoal && (changed?.habitId ? `${changedGoal.id}-${changed.habitId}` : stepCards(changedGoal).at(-1)?.id)

  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <PageTop plan={plan} />
      {!ready || !plan ? (
        <LoadingCard />
      ) : (
        <div className="zz-card">
          <header className="zz-card-head">
            <h1 className="zz-title">Redesign my plan</h1>
          </header>

          <div className="space-y-8">
          {changed ? (
            <div className="space-y-4" role="status">
              <p className="zz-note zz-note-ok">
                Changed to: <span className="zz-hand">{changed.to}</span>
              </p>
              <p>
                {!changed.easier && 'Now you know one thing that doesn’t work. '}
                Write the new step on a fresh card{changedGoal && `, number it ${cardNumber(changedGoal)},`} and keep
                the old one behind it.
              </p>
              <div className="flex flex-wrap gap-2">
                {habits.length > 0 && (
                  <StepLink href={`/zazen/plan?step=summary${newCard ? `&open=${newCard}` : ''}`} className="zz-btn zz-btn-primary">
                    See your deck
                  </StepLink>
                )}
                <button
                  type="button"
                  className="zz-btn"
                  onClick={() => {
                    setChanged(null)
                    setPicked(undefined)
                  }}
                >
                  Redesign something else
                </button>
              </div>
            </div>
          ) : habits.length === 0 ? (
            <>
              <section className="space-y-5">
                <p>
                  No plan is saved here. Copy your weekly step from its card.
                </p>
                <LineField
                  label="I will"
                  value={copied.action}
                  placeholder="run for 20 minutes"
                  onChange={(action) => setCopied({ ...copied, action })}
                />
                <div className="space-y-2">
                  <p className="zz-label">How many times a week?</p>
                  <NumberPad
                    from={1}
                    to={7}
                    label="Times a week"
                    value={copied.perWeek ?? DEFAULT_PER_WEEK}
                    onChange={(perWeek) => setCopied({ ...copied, perWeek })}
                  />
                </div>
                <LineField
                  label="On a rough day, it is enough to"
                  value={copied.minimumVersion}
                  placeholder="walk around the block"
                  onChange={(minimumVersion) => setCopied({ ...copied, minimumVersion })}
                />
              </section>
              {copied.action.trim() && <HabitChange habit={copied} onChanged={setChanged} />}
            </>
          ) : (
            <>
              {habits.length > 1 && (
                <section className="space-y-3">
                  <h2 className="zz-label text-lg">Which habit?</h2>
                  <Choice
                    label="Which habit?"
                    options={habits.map(({ goal, habit }) => ({
                      value: habit.id,
                      label: describeHabit(habit),
                      hint: goal.title,
                    }))}
                    value={picked}
                    onChange={setPicked}
                    stacked
                  />
                </section>
              )}
              {current && <HabitChange key={current.habit.id} {...current} update={update} onChanged={setChanged} />}
            </>
          )}

          {habits.length > 0 && !changed && (
            <p className="zz-hint border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
              Did the goal change?{' '}
              <Link href="/zazen/plan?step=summary" className="underline">
                Edit your plan
              </Link>
            </p>
          )}
          </div>
        </div>
      )}
    </main>
  )
}

function HabitChange({
  goal,
  habit,
  update,
  onChanged,
}: {
  habit: Habit
  /** Both missing for a habit copied off a card: then there is no plan to write the change to. */
  goal?: Goal
  update?: PlanUpdate
  onChanged: (change: Change) => void
}) {
  const [reason, setReason] = useState<Reason>()
  const [replacement, setReplacement] = useState('')
  const friction = reason && reason !== 'too_easy' ? FRICTION[reason] : null
  const done = (to: string, habitId?: string) => onChanged({ to, easier: reason === 'too_easy', goalId: goal?.id, habitId })

  const resize = (o: SizeOption, kind: 'shrink' | 'grow') => {
    const now = new Date().toISOString()
    if (goal) update?.((p) => resizeHabit(p, goal.id, habit.id, o.patch, kind, now, reason))
    done(describeHabit({ ...habit, ...o.patch }), habit.id)
  }

  return (
    <>
      <section className="space-y-3">
        {goal && (
          <div>
            <p className="zz-hand text-xl leading-snug">{describeHabit(habit)}</p>
            <p className="zz-hint">For {goal.title}</p>
          </div>
        )}
        <h2 className="zz-label text-lg">What gets in the way?</h2>
        <Choice label="What gets in the way?" options={REASONS} value={reason} onChange={setReason} />
      </section>

      {friction && (
        <section className="space-y-4">
          <h2 className="zz-label text-lg">What might help</h2>
          <ul className="zz-note list-none space-y-1">
            {friction.fixes.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {friction.offerShrink && (
            <div className="space-y-2">
              <p className="zz-label">Make it smaller</p>
              <SizeOptions
                options={shrinkOptions(habit)}
                empty="It is already as small as it goes. Try a different time or place instead."
                onPick={(o) => resize(o, 'shrink')}
              />
            </div>
          )}
          {goal && (
            <StepLink href={`/zazen/plan?step=habits&goal=${goal.id}`} className="zz-btn">
              Edit when, where or how often
            </StepLink>
          )}
        </section>
      )}

      {reason === 'too_easy' && (
        <section className="space-y-2">
          <h2 className="zz-label text-lg">Make it a little bigger</h2>
          {growOptions(habit).length === 0 && (
            <p className="zz-hint">You already do this every day. A harder version may be a new habit.</p>
          )}
          <SizeOptions options={growOptions(habit)} onPick={(o) => resize(o, 'grow')} />
        </section>
      )}

      {reason && (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault()
            const action = replacement.trim()
            if (!action) return
            const now = new Date().toISOString()
            if (goal) update?.((p) => replaceHabit(p, goal.id, habit.id, action, now))
            done(action)
          }}
        >
          <label className="zz-label block" htmlFor="zz-replacement">
            Or swap it for a different habit
          </label>
          <div className="flex items-end gap-2">
            <LineInput
              id="zz-replacement"
              value={replacement}
              placeholder="Something you would rather do"
              onChange={(e) => setReplacement(e.target.value)}
            />
            <button type="submit" className="zz-btn zz-btn-small" disabled={!replacement.trim()}>
              Swap
            </button>
          </div>
        </form>
      )}
    </>
  )
}

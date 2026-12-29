'use client'

import { useId, useState } from 'react'
import { goalIdeas, type GoalIdea } from '../../lib/ahead'
import { EXAMPLES } from '../../lib/examples'
import { DEFAULT_AREAS, newGoal, removeGoal, updateGoal } from '../../lib/plan'
import { walkthroughGoal } from '../../lib/flow'
import { lowestAreas } from '../../lib/rules'
import type { WheelSnapshot, ZazenPlan } from '../../lib/types'
import { CardHead, Choice, joinNames, LineInput, LineText, NumberPad } from '../../ui'
import WheelChart from '../../WheelChart'
import type { StepProps } from '../stepTypes'

const MIN_AREAS = 3
const MAX_AREAS = 10

function defaultSnapshot(): WheelSnapshot {
  return { takenAt: '', ratings: DEFAULT_AREAS.map((area) => ({ area, score: 0 })) }
}

/** The baseline wheel, or the unsaved default until the person touches it. */
export function baselineWheel(plan: ZazenPlan): WheelSnapshot {
  return plan.wheel[0] ?? defaultSnapshot()
}

/** Friends plan in the same room, each on their own phone. Nothing is shared through the site. */
export function CompanyStep({ plan, update }: StepProps) {
  const company = plan.company ?? 'solo'
  return (
    <>
      <CardHead title="Who is planning today?" />
      <div className="space-y-6">
        <Choice
          label="Who is planning today?"
          options={[
            { value: 'solo', label: 'Just me' },
            { value: 'friends', label: 'Me and friends', hint: 'In the same room, or on a call' },
          ]}
          value={company}
          onChange={(v) => update((p) => ({ ...p, company: v }))}
          stacked
        />
        {company === 'friends' && (
          <div className="space-y-2">
            <p className="zz-label">How it works</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Everyone opens this page on their own phone and picks their own goal.</li>
              <li>Answer each question for yourself first. After it, a question for the group comes up.</li>
              <li>Talk it over for as long as you like. Ask rather than advise, and anyone can pass.</li>
              <li>Have two index cards and a pen each. Nothing you type is shared by the site.</li>
            </ul>
          </div>
        )}
      </div>
    </>
  )
}

/** The opening question: what brought them here, before anything else is asked. */
export function FirstGoalStep({ plan, update }: StepProps) {
  const id = useId()
  const write = (title: string) =>
    update((p) => {
      const first = walkthroughGoal(p)
      if (first) return updateGoal(p, first.id, { title })
      return { ...p, goals: [...p.goals, newGoal(title, new Date().toISOString())] }
    })
  return (
    <>
      <CardHead
        title={<label htmlFor={id}>What is one thing you want to make happen?</label>}
        lede="Whatever brought you here. Rough words are fine. Start with just one; you can add others once it has a plan."
      />
      <LineText
        id={id}
        value={walkthroughGoal(plan)?.title ?? ''}
        maxLength={140}
        placeholder={EXAMPLES.goal}
        autoFocus
        onChange={(e) => write(e.target.value)}
      />
    </>
  )
}

export function WheelStep({ plan, update }: StepProps) {
  const snap = baselineWheel(plan)

  const write = (ratings: WheelSnapshot['ratings']) =>
    update((p) => {
      const first: WheelSnapshot = {
        takenAt: p.wheel[0]?.takenAt || new Date().toISOString(),
        ratings,
      }
      return { ...p, wheel: [first, ...p.wheel.slice(1)] }
    })

  const low = lowestAreas(snap)

  return (
    <>
      <CardHead
        title="How is each part of your life going?"
        lede="Step back from single goals and look at the whole picture. Score each area from 1 to 10 on gut feel. The first number that comes to mind is usually the honest one. Rename or remove areas so the list fits your life."
      />
      <div className="grid gap-8 md:grid-cols-[1fr_15rem] md:items-start">
        <ul className="space-y-5">
          {snap.ratings.map((r, i) => (
            <li key={i} className="space-y-2">
              <div className="flex items-end gap-2">
                <LineInput
                  aria-label={`Area ${i + 1} name`}
                  value={r.area}
                  maxLength={40}
                  onChange={(e) =>
                    write(snap.ratings.map((x, j) => (j === i ? { ...x, area: e.target.value } : x)))
                  }
                />
                {snap.ratings.length > MIN_AREAS && (
                  <button
                    type="button"
                    className="zz-x"
                    aria-label={`Remove ${r.area || 'this area'}`}
                    onClick={() => write(snap.ratings.filter((_, j) => j !== i))}
                  >
                    ×
                  </button>
                )}
              </div>
              <NumberPad
                from={1}
                to={10}
                label={`Score for ${r.area || 'this area'}`}
                value={r.score || undefined}
                onChange={(score) =>
                  write(snap.ratings.map((x, j) => (j === i ? { ...x, score } : x)))
                }
              />
            </li>
          ))}
          {snap.ratings.length < MAX_AREAS && (
            <li>
              <button
                type="button"
                className="zz-btn zz-btn-small"
                onClick={() => write([...snap.ratings, { area: 'New area', score: 0 }])}
              >
                Add an area
              </button>
            </li>
          )}
        </ul>
        <div className="space-y-4 md:sticky md:top-6">
          <WheelChart ratings={snap.ratings} />
          {low.length > 0 ? (
            <p className="zz-note">
              Lowest right now: {joinNames(low)}. A weak spot often holds the others back, so
              keep these in mind when you write your goals.
            </p>
          ) : (
            <p className="zz-note">If this wheel were on a bike, how smoothly would it roll?</p>
          )}
        </div>
      </div>
    </>
  )
}

export function GoalsStep({ plan, update }: StepProps) {
  const areaId = useId()
  const areas = baselineWheel(plan).ratings.map((r) => r.area).filter(Boolean)
  const low = plan.wheel.length > 0 ? lowestAreas(plan.wheel[0]) : []
  const goals = plan.goals.filter((g) => g.status !== 'merged')
  const [adding, setAdding] = useState(false)
  // The blank line at the end becomes a goal with its first letter, so leaving never loses one.
  const blank = adding || goals.length === 0

  const ideas = goalIdeas(plan)

  const add = ({ title, area }: GoalIdea) => {
    setAdding(false)
    update((p) => ({ ...p, goals: [...p.goals, newGoal(title, new Date().toISOString(), area)] }))
  }

  return (
    <>
      <CardHead
        title="What other goals do you have in mind?"
        lede="For the year or just the next month, big or small. Don't sort or judge them yet. If one goal is enough, leave it at that."
      />
      {low.length > 0 && (
        <p className="zz-note mb-6">
          You scored {joinNames(low)} lowest. What would move one of them up a point or two by the
          end of the year? Not to a 10, just better.
        </p>
      )}
      {ideas.length > 0 && (
        <section aria-labelledby="ideas-h" className="mb-6 space-y-2">
          <h2 id="ideas-h" className="zz-label">
            From your look ahead
          </h2>
          <p className="zz-hint">Tap one to put it on your list. You can reword it there.</p>
          <div className="flex flex-wrap gap-2">
            {ideas.map((idea) => (
              <button key={idea.title} type="button" className="zz-chip max-w-full" onClick={() => add(idea)}>
                <span className="zz-hand text-lg leading-snug">{idea.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <ul className="space-y-4">
        {[...goals, ...(blank ? [null] : [])].map((g, i) => (
          <li key={i} className="space-y-1">
            <div className="flex items-end gap-2">
              <LineText
                aria-label="Goal"
                value={g?.title ?? ''}
                maxLength={140}
                placeholder={EXAMPLES.goal}
                autoFocus={!g}
                onChange={(e) => {
                  const title = e.target.value
                  if (g) update((p) => updateGoal(p, g.id, { title }))
                  else add({ title })
                }}
              />
              {g && (
                <button
                  type="button"
                  className="zz-x"
                  aria-label={`Remove "${g.title}"`}
                  onClick={() => update((p) => removeGoal(p, g.id))}
                >
                  ×
                </button>
              )}
            </div>
            {g && areas.length > 0 && (
              <div className="flex items-center gap-2">
                <label className="zz-hint" htmlFor={`${areaId}-${g.id}`}>
                  Area
                </label>
                <select
                  id={`${areaId}-${g.id}`}
                  className="zz-select"
                  value={g.area ?? ''}
                  onChange={(e) =>
                    update((p) => updateGoal(p, g.id, { area: e.target.value || undefined }))
                  }
                >
                  <option value="">None</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="zz-btn zz-btn-small mt-5"
        disabled={blank || !goals[goals.length - 1].title.trim()}
        onClick={() => setAdding(true)}
      >
        Add another goal
      </button>
    </>
  )
}

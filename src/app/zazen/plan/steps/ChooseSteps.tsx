'use client'

import { useId } from 'react'
import {
  fundedGoals,
  MAX_FUNDED,
  mergeGoal,
  moveFunded,
  openGoals,
  setFunded,
  toggleHelps,
  unmergeGoal,
} from '../../lib/plan'
import { areasTouched, FOCUS_AREA_LIMIT, synergyClusters, synergyDegree } from '../../lib/rules'
import type { Goal } from '../../lib/types'
import { CardHead, joinNames } from '../../ui'
import type { StepProps } from '../stepTypes'

function NoGoals({ goTo }: { goTo: StepProps['goTo'] }) {
  return (
    <div className="space-y-3">
      <p>There are no goals to work with yet.</p>
      <button type="button" className="zz-btn" onClick={() => goTo('goals')}>
        Write your goals
      </button>
    </div>
  )
}

export function SynergyStep({ plan, update, goTo }: StepProps) {
  const mergeId = useId()
  const goals = openGoals(plan)
  const merged = plan.goals.filter((g) => g.status === 'merged')
  const byId = new Map(plan.goals.map((g) => [g.id, g]))
  const clusters = synergyClusters(goals)

  if (goals.length === 0) {
    return (
      <>
        <CardHead title="Which goals help each other?" />
        <NoGoals goTo={goTo} />
      </>
    )
  }

  return (
    <>
      <CardHead
        title="Which goals help each other?"
        lede="Parts of life lean on each other: sleep better and work goes better. For each goal, tap the others it would make easier."
      />
      {goals.length < 2 ? (
        <p className="zz-note">With one goal there is nothing to connect yet. Skip ahead.</p>
      ) : (
        <ul className="space-y-8">
          {goals.map((g) => {
            const others = goals.filter((o) => o.id !== g.id)
            return (
              <li key={g.id} className="space-y-3">
                <p className="zz-hand text-xl leading-snug">{g.title}</p>
                <p className="zz-hint">Working on this makes these easier:</p>
                <div className="flex flex-wrap gap-2">
                  {others.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className="zz-chip max-w-full"
                      aria-pressed={g.helps.includes(o.id)}
                      onClick={() => update((p) => toggleHelps(p, g.id, o.id))}
                    >
                      <span className="truncate">{o.title}</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="zz-hint" htmlFor={`${mergeId}-${g.id}`}>
                    Really part of another goal?
                  </label>
                  <select
                    id={`${mergeId}-${g.id}`}
                    className="zz-select max-w-full"
                    value=""
                    onChange={(e) => {
                      const into = e.target.value
                      if (into) update((p) => mergeGoal(p, g.id, into))
                    }}
                  >
                    <option value="">Merge into...</option>
                    {others.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.title}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {clusters.length > 0 && (
        <div className="mt-8 space-y-2">
          <h2 className="zz-label">Goals that feed each other</h2>
          {clusters.map((ids) => (
            <p key={ids.join()} className="zz-note zz-note-ok">
              {joinNames(ids.map((id) => byId.get(id)?.title ?? ''))}. Progress on one pushes the
              others along.
            </p>
          ))}
        </div>
      )}

      {merged.length > 0 && (
        <div className="mt-8 space-y-2">
          <h2 className="zz-label">Merged</h2>
          <ul className="space-y-2">
            {merged.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  <span className="zz-hand">{g.title}</span> is now part of{' '}
                  <span className="zz-hand">{byId.get(g.mergedInto ?? '')?.title ?? 'another goal'}</span>
                </span>
                <button
                  type="button"
                  className="zz-btn zz-btn-quiet zz-btn-small"
                  onClick={() => update((p) => unmergeGoal(p, g.id))}
                >
                  Undo
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function GoalMeta({ goal, goals }: { goal: Goal; goals: Goal[] }) {
  const degree = synergyDegree(goal, goals)
  const bits: string[] = []
  if (goal.area) bits.push(goal.area)
  if (degree > 0) bits.push(degree === 1 ? 'connected to 1 other goal' : `connected to ${degree} others`)
  if (bits.length === 0) return null
  return <span className="zz-hint">{bits.join(', ')}</span>
}

export function PrioritizeStep({ plan, update, goTo }: StepProps) {
  const goals = openGoals(plan)
  const funded = fundedGoals(plan)
  const rest = goals.filter((g) => g.status !== 'funded')
  const full = funded.length >= MAX_FUNDED
  const areas = areasTouched(funded)
  const wanted = (plan.lookAhead?.areas ?? []).map((a) => a.area)
  const sayNo = plan.lookAhead?.sayNo?.trim()

  if (goals.length === 0) {
    return (
      <>
        <CardHead title="Which goals get your energy?" />
        <NoGoals goTo={goTo} />
      </>
    )
  }

  return (
    <>
      <CardHead
        title="Which goals get your energy?"
        lede="Your first goal stays on top unless you move it. Fund the ones you have room for next to it, up to five. The rest go on the shelf, not in the bin, and can be swapped in later."
      />

      {(wanted.length > 0 || sayNo) && (
        <div className="zz-note mb-6 space-y-1">
          <p className="font-bold">From your look ahead</p>
          {wanted.length > 0 && <p>More energy for {joinNames(wanted)}.</p>}
          {sayNo && (
            <p>
              Saying no to: <span className="zz-hand text-lg">{sayNo}</span>
            </p>
          )}
        </div>
      )}

      <section aria-labelledby="funded-h" className="space-y-3">
        <h2 id="funded-h" className="zz-label">
          Funded ({funded.length} of {MAX_FUNDED})
        </h2>
        {funded.length === 0 ? (
          <p className="zz-hint">Nothing funded yet. Pick from the list below.</p>
        ) : (
          <ol className="space-y-3">
            {funded.map((g, i) => (
              <li key={g.id} className="zz-subcard grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 sm:grid-cols-[auto_1fr_auto]">
                <span className="pt-1 font-bold tabular-nums">{i + 1}</span>
                <div className="min-w-0 space-y-1">
                  <p className="zz-hand text-xl leading-snug break-words">{g.title}</p>
                  <GoalMeta goal={g} goals={goals} />
                </div>
                <div className="col-start-2 flex items-center gap-1 sm:col-start-3">
                  <button
                    type="button"
                    className="zz-btn zz-btn-small"
                    aria-label={`Move "${g.title}" up`}
                    disabled={i === 0}
                    onClick={() => update((p) => moveFunded(p, g.id, -1))}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="zz-btn zz-btn-small"
                    aria-label={`Move "${g.title}" down`}
                    disabled={i === funded.length - 1}
                    onClick={() => update((p) => moveFunded(p, g.id, 1))}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="zz-btn zz-btn-quiet zz-btn-small"
                    onClick={() => update((p) => setFunded(p, g.id, false))}
                  >
                    Unfund
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
        {funded.length > 0 && funded.length < 3 && (
          <p className="zz-hint">One or two is fine too, if that is what the year can hold.</p>
        )}
        {areas.length > FOCUS_AREA_LIMIT && (
          <p className="zz-note zz-note-warn">
            These touch {areas.length} areas of life ({joinNames(areas)}). Most of your energy should
            go to two or three. The others can still get small steps.
          </p>
        )}
        {areas.length > 0 && areas.length <= FOCUS_AREA_LIMIT && (
          <p className="zz-note">Your energy goes to {joinNames(areas)}.</p>
        )}
      </section>

      {rest.length > 0 && (
        <section aria-labelledby="rest-h" className="mt-8 space-y-3">
          <h2 id="rest-h" className="zz-label">
            Everything else
          </h2>
          {full && <p className="zz-hint">Five is the limit. Unfund one to swap it.</p>}
          <ul className="space-y-3">
            {rest.map((g) => (
              <li key={g.id} className="flex items-start gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="zz-hand text-xl leading-snug break-words">{g.title}</p>
                  <GoalMeta goal={g} goals={goals} />
                </div>
                <button
                  type="button"
                  className="zz-btn zz-btn-small shrink-0"
                  disabled={full}
                  onClick={() => update((p) => setFunded(p, g.id, true))}
                >
                  Fund
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

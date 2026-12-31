'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { goalIdeas, hasLookedAhead, lookAheadStart, type GoalIdea } from '../../lib/ahead'
import { EXAMPLES } from '../../lib/examples'
import { newGoal, removeGoal, updateGoal } from '../../lib/plan'
import { walkthroughGoal } from '../../lib/flow'
import { areaNames } from '../../lib/pillars'
import { QUESTIONS } from '../../lib/questions'
import { lowestAreas } from '../../lib/rules'
import type { Goal } from '../../lib/types'
import { CardHead, Choice, joinNames, LineText } from '../../ui'
import type { StepProps } from '../stepTypes'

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
            { value: 'friends', label: 'Me and friends' },
          ]}
          value={company}
          onChange={(v) => update((p) => ({ ...p, company: v }))}
          stacked
        />
        {company === 'friends' && (
          <p>Each of you needs a phone, a pen and a few index cards.</p>
        )}
      </div>
    </>
  )
}

/** The opening question: what brought them here, before anything else is asked. Later, with a goal, it changes that one's title. */
export function FirstGoalStep({ plan, update, goal }: StepProps & { goal?: Goal }) {
  const id = useId()
  const write = (title: string) =>
    update((p) => {
      const first = goal ?? walkthroughGoal(p)
      if (first) return updateGoal(p, first.id, { title })
      return { ...p, goals: [...p.goals, newGoal(title, new Date().toISOString())] }
    })
  return (
    <>
      <CardHead title={<label htmlFor={id}>{QUESTIONS.first_goal}</label>} />
      <LineText
        id={id}
        value={(goal ?? walkthroughGoal(plan))?.title ?? ''}
        maxLength={140}
        placeholder={EXAMPLES.goal}
        autoFocus
        onChange={(e) => write(e.target.value)}
      />
    </>
  )
}

export function GoalsStep({ plan, update }: StepProps) {
  const areaId = useId()
  const areas = areaNames(plan)
  // The look ahead already asked what would make a part of life better.
  const low = plan.lookAhead?.areas?.length ? [] : lowestAreas(plan.wheel[0])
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
      <CardHead title="What other goals do you have in mind?" />
      {low.length > 0 && (
        <p className="zz-note mb-6">
          Furthest from your ideal self: {joinNames(low)}
        </p>
      )}
      {ideas.length > 0 && (
        <section aria-labelledby="ideas-h" className="mb-6 space-y-2">
          <h2 id="ideas-h" className="zz-label">
            Tap to add from your look ahead
          </h2>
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
            <div className="flex items-center gap-2">
              <LineText
                aria-label="Goal"
                value={g?.title ?? ''}
                maxLength={140}
                // Only the short ones: a box is as tall as its longest example, and there can be many here.
                placeholder={EXAMPLES.goal.slice(0, 2)}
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
                  {/* A goal keeps its area when that stops being a pillar. */}
                  {(g.area && !areas.includes(g.area) ? [...areas, g.area] : areas).map((a) => (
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
      {!hasLookedAhead(plan.lookAhead) && (
        <p className="mt-8 text-[var(--zz-muted)]">
          Not sure what to add?{' '}
          <Link href={lookAheadStart(plan)} className="zz-link">
            Look ahead to {plan.year}
          </Link>
        </p>
      )}
    </>
  )
}

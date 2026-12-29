'use client'

import { isAboutStopping } from '../../lib/clarity'
import { EXAMPLES } from '../../lib/examples'
import { updateGoal } from '../../lib/plan'
import { CardHead, LineField, StringList } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

const WHY_PROMPTS = [
  { label: 'Why does this matter to you?', placeholder: EXAMPLES.why },
  { label: 'And why does that matter?', placeholder: EXAMPLES.deeper },
  { label: 'And underneath that?', placeholder: EXAMPLES.deepest },
]

function Moonshot({ text }: { text?: string }) {
  if (!text) return null
  return <p className="zz-hint mb-5">A first step toward your moonshot: {text}</p>
}

export function WhyStep({ goal, update }: GoalStepProps) {
  const setWhy = (i: number, v: string) =>
    update((p) => {
      const why = [...goal.why]
      why[i] = v
      // keep the chain dense: drop trailing blanks
      while (why.length && !why[why.length - 1]?.trim()) why.pop()
      return updateGoal(p, goal.id, { why: why.map((w) => w ?? '') })
    })

  // Show the next "why" only once the one above it has an answer.
  const shown = Math.min(WHY_PROMPTS.length, Math.max(1, goal.why.filter((w) => w.trim()).length + 1))

  return (
    <>
      <CardHead
        subject={goal.title}
        title="Why does it matter to you?"
        lede="The goal is the means. The reason underneath is the meaning, and it is what keeps you going when the week gets hard. Keep asking why until you hit something true."
      />
      <Moonshot text={goal.moonshot} />
      <div className="space-y-6">
        {(goal.instead?.trim() || isAboutStopping(goal.title)) && (
          <LineField
            label="What will you do instead?"
            value={goal.instead}
            placeholder={EXAMPLES.instead}
            onChange={(instead) => update((p) => updateGoal(p, goal.id, { instead }))}
          />
        )}
        {WHY_PROMPTS.slice(0, shown).map((q, i) => (
          <LineField
            key={i}
            label={q.label}
            value={goal.why[i]}
            placeholder={q.placeholder}
            multiline
            onChange={(v) => setWhy(i, v)}
          />
        ))}
      </div>
    </>
  )
}

/** "I'm someone who..." lines, on their own card or in the full form. */
export function IdentityLines({ goal, update, autoFocus }: Pick<GoalStepProps, 'goal' | 'update'> & { autoFocus?: boolean }) {
  return (
    <StringList
      label="I'm someone who"
      prefix="I'm someone who"
      items={goal.identity}
      max={3}
      autoFocus={autoFocus}
      placeholder={EXAMPLES.identity}
      onChange={(identity) => update((p) => updateGoal(p, goal.id, { identity }))}
    />
  )
}

export function IdentityStep({ goal, update }: GoalStepProps) {
  return (
    <>
      <CardHead
        subject={goal.title}
        title="Picture it done."
        lede="Imagine the day you get there, and the person you have become by then."
      />
      <div className="space-y-6">
        <LineField
          label="What is different?"
          hint="Something you can see or do that you can't today."
          value={goal.endResult}
          placeholder={EXAMPLES.picture}
          multiline
          onChange={(endResult) => update((p) => updateGoal(p, goal.id, { endResult }))}
        />
        <LineField
          label="How does it feel?"
          value={goal.feeling}
          placeholder={EXAMPLES.feeling}
          onChange={(feeling) => update((p) => updateGoal(p, goal.id, { feeling }))}
        />
        <div className="space-y-2">
          <p className="zz-label">Who are you by then?</p>
          <IdentityLines goal={goal} update={update} />
        </div>
      </div>
    </>
  )
}

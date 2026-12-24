'use client'

import { updateGoal } from '../../lib/plan'
import { CardHead, LineField, StringList } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

const WHY_PROMPTS = [
  { label: 'Why does this matter to you?', placeholder: 'So I stop dreading the end of the month' },
  { label: 'And why does that matter?', placeholder: 'Money worry leaks into everything else' },
  { label: 'And underneath that?', placeholder: 'I want to feel free to say yes to things' },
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
        title="Why do you want this?"
        lede="The goal is the means. The reason underneath is the meaning, and it is what keeps you going when the week gets hard. Keep asking why until you hit something true."
      />
      <Moonshot text={goal.moonshot} />
      <div className="space-y-6">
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
        <LineField
          label="How do you hope to feel when you get there?"
          value={goal.feeling}
          placeholder="Calm, and a little proud"
          onChange={(v) => update((p) => updateGoal(p, goal.id, { feeling: v }))}
        />
        <LineField
          label="Describe the finish line as if it already happened."
          hint="Present tense, and what it changes for you. Your brain works harder for a result it can picture than for a routine."
          value={goal.endResult}
          placeholder="I can cover three months of bills, so a surprise expense is just an errand."
          multiline
          onChange={(v) => update((p) => updateGoal(p, goal.id, { endResult: v }))}
        />
      </div>
    </>
  )
}

export function IdentityStep({ goal, plan, update }: GoalStepProps) {
  return (
    <>
      <CardHead
        subject={goal.title}
        title="Who is the person who already lives this?"
        lede="Picture yourself a few years on, with this done. What do they do day to day? Often it is things you already do, just treated differently."
      />
      <StringList
        label="I'm someone who"
        prefix="I'm someone who"
        items={goal.identity}
        max={3}
        placeholder="protects their sleep like it matters"
        onChange={(identity) => update((p) => updateGoal(p, goal.id, { identity }))}
      />

      <section aria-labelledby="deck-h" className="mt-10 space-y-6 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <div>
          <h2 id="deck-h" className="zz-label text-lg">
            For your whole deck
          </h2>
          <p className="zz-hint">
            These go on the cards you reread every day, so they are asked once, not per goal.
          </p>
        </div>
        <div className="space-y-2">
          <p className="zz-label">What do you stand for?</p>
          <StringList
            label="Value"
            items={plan.deck.values}
            max={6}
            placeholder="Health first, healthily"
            onChange={(values) => update((p) => ({ ...p, deck: { ...p.deck, values } }))}
          />
        </div>
        <LineField
          label="Your mission, in a line (optional)"
          value={plan.deck.mission}
          placeholder="Make the people around me braver"
          onChange={(mission) => update((p) => ({ ...p, deck: { ...p.deck, mission } }))}
        />
        <div className="space-y-2">
          <p className="zz-label">Things you once doubted you could do, and did.</p>
          <p className="zz-hint">When a goal feels impossible, these are the evidence that it isn&rsquo;t.</p>
          <StringList
            label="Something you did"
            items={plan.deck.proof}
            max={8}
            placeholder="Moved cities on my own"
            onChange={(proof) => update((p) => ({ ...p, deck: { ...p.deck, proof } }))}
          />
        </div>
      </section>
    </>
  )
}

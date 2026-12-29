'use client'

import CardFace, { StampSpots } from '../../CardFace'
import { DotGuide } from '../../Dots'
import { formatLong } from '../../lib/dates'
import { EXAMPLES } from '../../lib/examples'
import { buildDeck } from '../../lib/deck'
import { updateGoal } from '../../lib/plan'
import { CELEBRATION_IDEAS, keptWeekSpots, OPEN_SPOTS, weeksUntil } from '../../lib/stamps'
import { Choice, CardHead, LineField, StringList } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

// ---------- stamp card ----------

function StampFields({ goal, plan, update, today }: GoalStepProps) {
  const weeks = keptWeekSpots(goal)
  const start = today > plan.startDate ? today : plan.startDate
  const available = goal.target ? weeksUntil(start, goal.target.due) : null
  const tight = available !== null && weeks > available
  return (
    <>
      <StringList
        label="Step"
        items={goal.stampSteps ?? []}
        max={OPEN_SPOTS}
        placeholder={EXAMPLES.step}
        onChange={(stampSteps) => update((p) => updateGoal(p, goal.id, { stampSteps }))}
      />
      {weeks > 0 && (
        <p className="zz-note">
          {weeks === 1 ? 'The last spot is' : `The other ${weeks} spots are`} for weeks you kept your
          habits. Worst-day versions count.
        </p>
      )}
      {tight && goal.target && (
        <p className="zz-note zz-note-warn">
          There {available === 1 ? 'is 1 full week' : `are ${available} full weeks`} until{' '}
          {formatLong(goal.target.due)}, so {weeks} kept weeks won&rsquo;t fit. Name a few more steps,
          or let the card run past that date.
        </p>
      )}
    </>
  )
}

export function CelebrationIdeas({ goal, update }: Pick<GoalStepProps, 'goal' | 'update'>) {
  return (
    <Choice
      label="Celebration ideas"
      options={CELEBRATION_IDEAS.map((idea) => ({ value: idea, label: idea }))}
      value={goal.celebration}
      onChange={(celebration) => update((p) => updateGoal(p, goal.id, { celebration }))}
    />
  )
}

/** The stamp card without the celebration, which gets its own card in the paper run. */
export function StampSteps(props: GoalStepProps) {
  return (
    <>
      <CardHead
        subject={props.goal.title}
        title="Which one-time steps will move this forward?"
        lede="Things you do once and can point to when they are done. Each one earns a stamp on a paper card with ten spots, and a full card means it is time to celebrate."
      />
      <div className="space-y-2">
        <StampFields {...props} />
      </div>
    </>
  )
}

export function StampsStep(props: GoalStepProps) {
  const { goal, update } = props
  return (
    <>
      <CardHead
        subject={goal.title}
        title="What will earn you a stamp?"
        lede="Your goal gets a paper card with ten spots, like the one from a coffee shop. Stamp it yourself or ask a friend to. A full card means it is time to celebrate."
      />
      <div className="space-y-8">
        <div className="space-y-2">
          <StampSpots filled={1} />
          <p className="zz-hint">Stamp 1 is for writing your cards today.</p>
        </div>

        <div className="space-y-2">
          <p className="zz-label">Which one-time steps will move this goal forward?</p>
          <p className="zz-hint">
            Things you do once and can point to when they are done. If one would take more than a couple of
            weeks, what is the first piece of it?
          </p>
          <StampFields {...props} />
        </div>

        <div className="space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
          <LineField
            label="How would you like to celebrate a full card?"
            hint="Reach your goal or a big milestone sooner? Celebrate then. A first idea is enough, on your own or with others."
            value={goal.celebration}
            placeholder={EXAMPLES.celebration}
            onChange={(celebration) => update((p) => updateGoal(p, goal.id, { celebration }))}
          />
          <CelebrationIdeas goal={goal} update={update} />
        </div>
      </div>
    </>
  )
}

// ---------- write the cards ----------

type CardsProps = Pick<GoalStepProps, 'goal' | 'plan'>

/** The goal's cards, laid out to copy. */
export function WriteCards({ goal, plan }: CardsProps) {
  const cards = buildDeck(plan).filter((c) => c.goalId === goal.id)
  const paper = cards.filter((c) => !c.back).length
  return (
    <>
      <CardHead
        subject={goal.title}
        title="Write it by hand."
        lede={`Take ${paper} blank ${paper === 1 ? 'card' : 'cards'} and a pen. What you typed was the draft, so change any words that don't sound like you. The paper cards are the ones you keep.`}
      />
      <ol className="space-y-5">
        {cards.map((c) => {
          const number = cards.slice(0, cards.indexOf(c) + 1).filter((x) => !x.back).length
          return (
            <li key={c.id}>
              <p className="zz-hint mb-1">
                Card {number}
                {c.back ? ', on the back' : ''}
              </p>
              <div className="zz-subcard">
                <CardFace card={c} big />
              </div>
            </li>
          )
        })}
      </ol>

      <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <h2 className="zz-label text-lg">After each session, draw a dot on the habit card</h2>
        <p className="zz-hint">Same day, by hand. Its size is how far you got, and every size counts.</p>
        <DotGuide />
      </section>
    </>
  )
}

function CardGuide() {
  return (
    <div className="space-y-4">
      <ol className="list-decimal space-y-2 pl-5">
        <li>After each session, draw a dot on the habit card.</li>
        <li>Stamp, sign or draw a star for each step you finish and each week you keep.</li>
        <li>
          After your first few dots or stamps, ask how hard it feels. Too hard? Write a smaller version of
          the habit. Too easy? Make it a little bigger.
        </li>
        <li>If it keeps slipping later on, make it smaller again.</li>
        <li>At ten stamps, celebrate. Then start a new card.</li>
      </ol>
      <p className="zz-hint">
        Planning with friends? Bring the cards when you meet, and let a friend do the stamping. Your why
        can stay private.
      </p>
    </div>
  )
}

/** How the cards are used, alone or with friends. */
export function ShareCards({ goal }: Pick<GoalStepProps, 'goal'>) {
  return (
    <>
      <CardHead
        subject={goal.title}
        title="Your cards take it from here."
        lede="Keep them where you will see them. You can close this site now."
      />
      <CardGuide />
    </>
  )
}

/** Both cards on one page, when opened from the plan. */
export function CardsStep({ goal, plan }: GoalStepProps) {
  return (
    <>
      <WriteCards goal={goal} plan={plan} />
      <section className="mt-8 space-y-3 border-t-2 border-dashed border-[var(--zz-rule)] pt-6">
        <h2 className="zz-label text-lg">Using your cards</h2>
        <CardGuide />
      </section>
    </>
  )
}

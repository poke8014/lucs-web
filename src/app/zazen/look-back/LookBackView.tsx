'use client'

import { lookAheadStart } from '../lib/ahead'
import type { LookBack } from '../lib/types'
import LookPage from '../LookPage'
import { CardHead, LineField } from '../ui'

/** The year behind, in five optional questions. The look ahead quotes the answers back. */
export default function LookBackView() {
  return (
    <LookPage
      closed="Looking back opens once your first goal has a plan."
      next={(plan) => ({ href: lookAheadStart(plan), label: `Look ahead to ${plan.year}` })}
    >
      {(plan, update) => {
        const year = plan.year - 1
        const field = (key: keyof LookBack) => ({
          value: plan.lookBack?.[key],
          maxLength: 600,
          enterKeyHint: 'enter' as const,
          onChange: (v: string) => update((p) => ({ ...p, lookBack: { ...p.lookBack, [key]: v } })),
        })
        return (
          <>
            <CardHead
              title={`Look back at ${year}`}
              lede="Scroll through your calendar and camera roll first, month by month. More happened than you remember. Then answer whichever of these you like."
            />
            <div className="space-y-6">
              <LineField
                label="What are you proudest of, and who helped?"
                placeholder="Finishing my certificate. Sam quizzed me every Sunday."
                multiline
                {...field('proud')}
              />
              <LineField
                label="What was the hardest part, and what got you through it?"
                placeholder="The move. Asking for help sooner than I usually do."
                multiline
                {...field('hard')}
              />
              <LineField
                label="What did you learn about yourself?"
                placeholder="I do better with a plan I can finish before breakfast"
                multiline
                {...field('learned')}
              />
              <LineField
                label={`What are you leaving behind in ${year}?`}
                placeholder="Saying yes when I mean maybe"
                multiline
                {...field('leaving')}
              />
              <LineField
                label={`If ${year} were a movie, what would it be called?`}
                hint="A good one to tell a friend."
                placeholder="The Year of Cardboard Boxes"
                {...field('movie')}
              />
            </div>
          </>
        )
      }}
    </LookPage>
  )
}

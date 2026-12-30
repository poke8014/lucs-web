// Questions to answer out loud when friends plan together. Each comes up once, on
// a screen of its own, after someone has answered for themselves. After that it
// waits behind the "?" on the card. See plan/GroupQuestion.tsx.
// Written as "I", so each person reads it as their own and shares their answer.

import type { AskId } from './asks'
import type { Goal, StepId } from './types'

/** Stands above every question. Nobody shares until the whole table has written something. */
export const GROUP_INVITE = 'Once everyone is done, share with the group'

const QUESTIONS: Partial<Record<StepId | AskId, string>> = {
  // Setting up a goal: one for each of its three parts (PARTS in flow.ts), on the part's last step.
  why: 'What is my goal, why now, and why does it matter to me? I can keep any of it to myself.',
  habits: 'What will be true for me in 13 weeks, and what will I do each week to get there?',
  first_time: 'What could get in my way, how will I get back to it, and when is my first time? Would anyone like to join me?',
  // The stamp card.
  milestones: 'What are my milestones? Will my friends be able to tell when I reach each one?',
  celebrate: 'How do I want to celebrate? Would everyone here look forward to it too?',
  stamp_card: 'When can we all meet next, so I can get my first stamp?',
}

export interface GroupQuestion {
  id: string
  text: string
  /** Belongs to this one card. Otherwise it is about the whole step, and waits for the step's last card. */
  own: boolean
}

export function groupQuestionFor(step: StepId, ask: AskId | null): GroupQuestion | undefined {
  if (ask && ask !== step) {
    const text = QUESTIONS[ask]
    if (text) return { id: ask, text, own: true }
  }
  const text = QUESTIONS[step]
  return text ? { id: step, text, own: false } : undefined
}

export function wasAsked(goal: Goal | undefined, question: GroupQuestion): boolean {
  return !!goal?.groupAsked?.includes(question.id)
}

export function markAsked(goal: Goal, question: GroupQuestion): Pick<Goal, 'groupAsked'> {
  return { groupAsked: [...new Set([...(goal.groupAsked ?? []), question.id])] }
}

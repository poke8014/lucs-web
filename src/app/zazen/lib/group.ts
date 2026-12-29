// Questions to answer out loud when friends plan together. Each comes up once, on
// a screen of its own, after someone has answered for themselves. After that it
// waits behind the "?" on the card. See plan/GroupQuestion.tsx.
// Written as "I", so each person reads it as their own and shares their answer.

import type { AskId } from './asks'
import type { Goal, StepId } from './types'

/** Stands above every question. Nobody shares until the whole table has written something. */
export const GROUP_INVITE = 'Once everyone is done, share with the group'

const QUESTIONS: Partial<Record<StepId | AskId, string>> = {
  first_goal: 'What is my goal, and why now?',
  why: 'Why does this matter to me? I can pass if I would rather keep it to myself.',
  target: 'What will be true for me in 13 weeks, and how will my friends be able to tell?',
  habits: 'What will I do each week, and when? Is that clear to everyone?',
  worst_day: 'What does just showing up look like for me? Could I still do it on a truly bad day?',
  premortem: 'What could get in my way, and what has helped me get back to something before?',
  first: 'When is my first time? Would anyone like to do it with me?',
  card: 'Does my card make sense to someone else? I read the front out loud, then swap with a friend.',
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

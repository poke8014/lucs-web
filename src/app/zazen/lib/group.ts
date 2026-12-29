// Questions for friends to ask each other while they plan together. Each comes up
// once, on a screen of its own, after someone has answered for themselves. After
// that it waits behind the "?" on the card. See plan/GroupQuestion.tsx.

import type { AskId } from './asks'
import type { Goal, StepId } from './types'

const QUESTIONS: Partial<Record<StepId | AskId, string>> = {
  first_goal: 'What goal did each of you pick? Read them out loud.',
  why: 'Who wants to share their why? Passing is fine.',
  target: 'How could the rest of us tell, that day, that you did it?',
  habits: 'Is it clear when each step happens, and what you will do?',
  worst_day: 'Is it small enough for a truly bad day?',
  premortem: 'What has helped each of you get back to something before?',
  first: 'Could the first time be together? Find a day that works for everyone.',
  card: 'Can you follow each other’s cards? Read the fronts out loud, then swap.',
  milestones: 'Will the rest of us be able to tell when each milestone is reached?',
  celebrate: 'What would all of us look forward to?',
  stamp_card: 'When do we meet next, to stamp what we have reached? Pick a day.',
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

// Flash cards for hard moments: the thought that stops someone on the front, and
// another way to look at it on the back. People pick the thoughts they know, or
// write their own, and copy the cards by hand. The site never asks which ones
// came up. Pure logic. Where the ideas come from: planning/zazen/method.md

import type { Deck } from './types'

export interface MomentCard {
  id: string
  thought: string
  answer: string
}

/** Written as "I", because the card is theirs. The ids are saved in plans: don't change them. */
export const MOMENTS: MomentCard[] = [
  {
    id: 'scared',
    thought: 'I’m scared.',
    answer: 'The fear is real. Is the danger? If not, this is what new feels like. Start small.',
  },
  {
    id: 'uncomfortable',
    thought: 'This is uncomfortable.',
    answer: 'Uncomfortable is a good sign. Pain isn’t. Which is this?',
  },
  {
    id: 'quit',
    thought: 'I want to quit.',
    answer: 'This is the low point, and it was always going to come. Do the rough-day version.',
  },
  {
    id: 'failed',
    thought: 'It didn’t work.',
    answer: 'Now I know one thing that doesn’t. What do I try next?',
  },
  {
    id: 'people',
    thought: 'What will people think?',
    answer: 'Would I still want this if nobody ever found out?',
  },
  {
    id: 'not-me',
    thought: 'I’m not that kind of person.',
    answer: 'Each time I do it, I am. What is the smallest way to do it today?',
  },
  {
    id: 'others-first',
    thought: 'I should look after everyone else first.',
    answer: 'I can give more when I look after myself too.',
  },
]

export const MAX_OWN_MOMENTS = 3
export const THOUGHT_LENGTH = 80
export const ANSWER_LENGTH = 140

/** On the back of a thought in their own words, until they write an answer. */
export const ASK_A_FRIEND = 'What would I tell a friend who thought this?'

/** The cards someone picked, in the order of the list, then their own. A thought left blank is no card. */
export function momentCards({ moments = [], ownMoments = [] }: Pick<Deck, 'moments' | 'ownMoments'>): MomentCard[] {
  return [
    ...MOMENTS.filter((m) => moments.includes(m.id)),
    ...ownMoments.flatMap(({ thought, answer }, i) =>
      thought.trim() ? [{ id: `own-${i}`, thought: thought.trim(), answer: answer.trim() || ASK_A_FRIEND }] : [],
    ),
  ]
}

export function toggleMoment(deck: Deck, id: string): Deck {
  const { moments = [] } = deck
  return { ...deck, moments: moments.includes(id) ? moments.filter((m) => m !== id) : [...moments, id] }
}

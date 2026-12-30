// Why a follow-up is asked: the psychology behind it, in our own words. Shown
// under "Why this question?" on questions that only appear when an answer left
// something out. Checked against each study's abstract or, for Sheeran, its tables.
// Links and limits: planning/zazen/method.md

import type { AskId } from './asks'

export interface Tip {
  text: string
  source: string
}

/** A question, or what changes about it: something that scares people gets its own way back. */
export type TipId = AskId | 'fear'

export const TIPS: Partial<Record<TipId, Tip>> = {
  instead: {
    text: 'It is easier to replace a habit than to just stop one. An old habit has its moments, and they keep coming. Planning only what not to do can keep it on your mind, but if you know what you will do instead, you have somewhere to go.',
    source: 'Adriaanse and others, 2011',
  },
  deeper: {
    text: 'A short answer is often the reason we think we should have. People keep putting effort into goals that fit what they care about themselves, so it is worth looking one layer down.',
    source: 'Sheldon and Elliot, 1999',
  },
  proof: {
    text: 'You can only see that you are getting closer if there is something to look at. Across 138 studies, people who kept an eye on their progress reached their goals more often.',
    source: 'Harkin and others, 2016',
  },
  cue: {
    text: 'A plan tied to a moment and a place doesn’t rely on remembering, because the moment reminds you. Across hundreds of tests, plans that named both a time and a place helped more than plans with only a time.',
    source: 'Sheeran and others, 2024',
  },
  response: {
    text: 'When things go wrong is a hard time to come up with a plan. If you have already decided “if this happens, I will do that”, there is less to work out in the moment.',
    source: 'Sheeran and others, 2024, on if-then plans',
  },
  fear: {
    text: 'Asking what is really at risk is a new way to look at the same situation. In a review of 306 comparisons, rethinking the situation changed how people felt. Trying not to feel it did not.',
    source: 'Webb, Miles and Sheeran, 2012',
  },
}

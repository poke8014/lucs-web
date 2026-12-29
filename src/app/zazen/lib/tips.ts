// Why a follow-up is asked: the psychology behind it, in our own words. Shown
// under "Why this question?" on questions that only appear when an answer left
// something out. Checked against each study's abstract or, for Sheeran, its tables.
// Links and limits: planning/zazen/method.md

import type { AskId } from './asks'

export interface Tip {
  text: string
  source: string
}

export const TIPS: Partial<Record<AskId, Tip>> = {
  instead: {
    text: 'Telling yourself what not to do keeps it on your mind. In one set of studies, people who planned not to have a snack ended up drawn to it more than people who planned what to have in its place. A habit is easier to swap than to leave empty.',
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
}

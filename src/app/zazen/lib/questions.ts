// The words of every question about one goal, in one place, because people meet
// them twice: on the card that asks, and on the page with all their answers.

export const QUESTIONS = {
  first_goal: 'What is one thing you want to make happen?',
  instead: 'What will you do instead?',
  why: 'Why does it matter to you?',
  deeper: 'And why does that matter?',
  target: 'What will be true 13 weeks from now?',
  checkable: 'Would a friend be able to tell if you got there?',
  proof: 'What could you show a friend that day?',
  action: 'When, where and what will you do?',
  worst_day: 'What does just showing up look like?',
  risk: 'What will most likely get in the way?',
  response: 'If that happens, how will you get back to it?',
  // Something that scares them gets its own way back.
  danger: 'The fear is real. Is the danger?',
  safe: 'What would make it safe?',
  anyway: 'What is the smallest step you could take anyway?',
  first: 'When is the first time?',
  witness: 'Who will ask you each week how it is going?',
  // The stamp card.
  milestones: 'Which milestones lead to it?',
  celebrate: 'How would you like to celebrate a full card?',
  // Not asked since 2026-12-30, when the ideal self took their place.
  picture: 'Picture it done. What is different?',
  feeling: 'How do you feel, now that you are there?',
  who: 'Who have you become by then?',
} as const

/** Reasons that get in the way, tapped more than typed. */
export const COMMON_RISKS = [
  'Work or school gets busy',
  'I am too tired',
  'I forget',
  'I get sick or travel',
  'I stop feeling like it',
  'It scares me',
]

/** What a tap on "Would a friend be able to tell?" and "Is the danger?" says. */
export const CHECKABLE = { yes: 'Yes, easily', no: 'Not really' } as const
export const DANGER = { yes: 'Yes', no: 'No, it is only uncomfortable' } as const

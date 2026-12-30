// Example answers shown in empty fields, one at a time (see RollingExamples in ui.tsx).
// Mix short and long, so a few words and a full thought both look welcome; about
// 80 characters at most, which wraps to three lines on a phone. Mix the subjects
// too: money, moving, making, learning, people. Mix how often as well: some things
// happen most days, others once a week. Money is in US dollars.

const EXAMPLE_MS = 5000
const REST_MS = 30_000

/**
 * How long an example stays before the next one. `shown` counts up from 0 and
 * keeps counting past the first round. The last of that round rests, so people
 * can think; every example after it stays twice as long.
 */
export function exampleMs(shown: number, count: number): number {
  if (shown < count - 1) return EXAMPLE_MS
  return shown === count - 1 ? REST_MS : EXAMPLE_MS * 2
}

export const EXAMPLES = {
  goal: [
    'Run a half marathon',
    'Hike more this year',
    "Save $5,000 so a surprise bill doesn't ruin my month",
    'Finish my short story',
    'Hold a real conversation in Spanish with my neighbor by summer',
  ],
  why: [
    'So I stop dreading the end of the month',
    'I always feel better after a day outside, and I keep putting it off',
    'I get winded playing with my kids, and I want to be the one who tires them out',
    'I miss making things',
    'My grandmother tells her best stories in a language I only half understand',
  ],
  deeper: [
    'Money worry leaks into everything else, even the good days',
    'I spend all week indoors, and I miss the person I am out there',
    'I want to be around for a long time',
    'It is when I feel most like myself, and I have gone years without it',
    'I want to know her while I still can',
  ],
  deepest: [
    'I want to feel free to say yes to things',
    'I want my kids to see that you can start something late and still finish it',
    'I want to trust my own word',
  ],
  picture: [
    'A $1,000 car repair is an errand, not a crisis',
    'I have a favorite trail, and I know it well enough to show someone',
    'I climb the stairs without stopping',
    'My story is printed, stapled and sitting on a friend’s shelf',
    'I order dinner in Spanish and nobody switches to English to help me',
  ],
  feeling: [
    'Calm',
    'Proud that I kept going after the first bad week',
    'Light and full of energy',
    'Brave enough to try the next thing, even if I might be bad at it',
  ],
  identity: [
    'sleeps well',
    'moves money to savings before spending any of it',
    'writes a little, even when it comes out bad',
    'says hello first',
  ],
  instead: [
    'Have fruit after dinner',
    'Read in bed, with my phone charging in the kitchen',
    'Text a friend',
    'Go for a short walk when I want a cigarette',
  ],
  check: [
    '$1,500 in the account',
    'Ten photos, one from each hike',
    'I run 5 km without stopping, and they can come along',
    'The printed draft in their hands',
  ],
  witness: ['Sam', 'My sister', 'Everyone at this table'],
  target: [
    'Save $1,500',
    'Go on ten hikes, one of them longer than any I have done',
    'Run 5 km without stopping, at a pace where I can still talk',
    'Finish the first draft',
    'Have ten Spanish chats of at least fifteen minutes each',
  ],
  // How often is picked under the step, so these leave it out.
  // A number and its unit sit side by side, so they get one example that stays put.
  // Rolling just the field with the cursor would pair "5" with "$".
  number: '5',
  unit: 'km',
  // `when` and `doing` finish one sentence: "When ___, I will ___." Each rolls on
  // its own, so any `when` has to make sense with any `doing`.
  when: [
    "I pour Monday's coffee in the kitchen",
    'it is Saturday morning, right after breakfast',
    'I get home from work, before I sit down',
    'the house is still quiet, at the kitchen table',
  ],
  doing: [
    'move $125 to savings',
    'hike 3 miles on a trail nearby',
    'run for 20 minutes around the park',
    'write one page',
    'call my neighbor and speak Spanish for 15 minutes',
  ],
  habitAmount: '20',
  habitUnit: 'minutes',
  enjoyment: [
    'My favorite podcast, but only while I do it',
    'With a friend',
    'In the nicest cafe nearby, with my phone left in my bag',
  ],
  reward: [
    'A good coffee',
    'A long, hot shower and nobody asking me for anything',
    'An episode of my show',
  ],
  minimum: [
    'open the app and move $5',
    'walk for 30 minutes in the closest park',
    'put my shoes on and walk around the block once',
    'write one sentence',
    'send my neighbor one message in Spanish',
  ],
  risk: [
    'Work gets busy and I never pick it back up',
    'It rains two weekends in a row and I drop it',
    'A surprise bill eats my savings',
    'I get sick',
    'I go too hard in the first two weeks and start to dread it',
  ],
  response: [
    'Move my runs to Saturday mornings until work calms down',
    'Pick a short trail close to home for the next dry weekend',
    'Start again at $10 on the next payday',
    'Text a friend the day I feel better, and go for a walk together',
    'Take a week off, then come back for one easy day a week',
  ],
  // Two ways on from something that scares people: there is danger in it, or there isn't.
  safe: [
    'Hike with a friend, on a marked trail',
    'Ask my doctor before I start running',
    'Keep two months of rent aside before I quit',
  ],
  anyway: [
    'Walk in, say hello and stay ten minutes',
    'Show the first page to one person',
    'Order one coffee in Spanish',
  ],
  thought: ['I always quit after two weeks', 'I’m too old to start', 'Everyone else is further along'],
  toAFriend: [
    'Two weeks is two weeks. Start again on Monday',
    'You will be the same age next year, with or without it',
    'You are not in a race with them',
  ],
  // Milestones go on the stamp card, so they fit in 60 characters. The last list sits
  // among ten lines: keep those to one line on a phone, or the row jumps.
  firstMilestone: [
    'My first $100 saved',
    'One hike, on a trail close to home',
    'Run for 10 minutes without stopping',
    'The first page, read out loud to a friend',
    'My first 10 dots',
  ],
  halfway: [
    '$2,500 saved',
    'A hike twice as long as my first one',
    'Run 5 km, slowly',
    'Half a draft, printed',
    'Order a whole meal in Spanish',
  ],
  milestone: [
    'A month with no dipping in',
    'A hike with someone new',
    'My first run in the rain',
    '20 dots on my card',
  ],
  celebration: [
    'Dinner at the noodle place',
    'A Saturday with no plans and no alarm',
    'A picnic',
    'We all try the thing I learned, and I get to be the teacher',
  ],
  value: [
    'Health first',
    'Kind before right, even when I am sure I am right',
    'Curious about everything',
  ],
  mission: [
    'Make the people around me braver',
    'Leave every place a little better than I found it, starting at home',
    'Make room at the table',
  ],
  proof: [
    "Moved to a new city where I didn't know anyone",
    'Paid off a $3,000 card',
    'Learned to swim at thirty',
  ],
}

interface AreaExample {
  /** Finishes "I'm someone who ...", and "My ideal self ..." where it is read back. */
  ideal: string
  /** Finishes "Today I ...". */
  today: string
  /** What has to happen this year to get closer. */
  next: string
}

/** One person's answers for each part of life, from the ideal self back to this year. */
export const AREA_EXAMPLES: Record<string, AreaExample | undefined> = {
  Health: {
    ideal: 'wakes up rested and runs before work',
    today: 'sleep six hours and run now and then',
    next: 'Asleep before midnight on weeknights',
  },
  Work: {
    ideal: 'makes things people use, and is home by six',
    today: 'answer emails until eight',
    next: 'Home by six, three days a week',
  },
  Money: {
    ideal: 'has six months of rent saved',
    today: 'have about two weeks of it',
    next: 'One month of rent saved',
  },
  'Family and friends': {
    ideal: 'knows what is going on in my brother’s life',
    today: 'text him on his birthday',
    next: 'A call with my brother every Sunday',
  },
  Love: {
    ideal: 'goes on a date every Friday, phones off',
    today: 'watch a show next to them while we both scroll',
    next: 'One evening a week with our phones in a drawer',
  },
  Growth: {
    ideal: 'jokes around in Spanish',
    today: 'know about fifty words',
    next: 'One real conversation in Spanish',
  },
  Fun: {
    ideal: 'plays in a loud, bad band',
    today: 'own a guitar with a broken string',
    next: 'One song, played in front of friends',
  },
  Home: {
    ideal: 'has a table where friends stay too long',
    today: 'eat on the couch, because the table is full',
    next: 'A kitchen table with nothing stored on it',
  },
  Community: {
    ideal: 'knows the neighbors by name',
    today: 'nod at people in the elevator',
    next: 'Know three neighbors by name',
  },
  Meaning: {
    ideal: 'starts the day in silence',
    today: 'check my phone before I am awake',
    next: 'Ten quiet minutes before the house wakes up',
  },
}

/** For a pillar in someone's own words, so it has to fit any of them. */
export const OWN_AREA_EXAMPLE: AreaExample = {
  ideal: 'makes time for it every week',
  today: 'get to it about once a month',
  next: 'Two evenings a month, kept free for it',
}

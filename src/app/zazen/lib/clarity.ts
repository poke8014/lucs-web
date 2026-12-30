// Reads a typed answer for what it already covers, so the planner only asks a
// follow-up when something is missing. Plain word rules, English only: no LLM,
// nothing leaves the device. When unsure they lean towards one optional
// question too many or too few, never towards blocking anyone.

const NUMBER_WORD = 'one|two|three|four|five|six|seven'
const NUMBERS = NUMBER_WORD.split('|')

/** "3", "three" or "once" as a number. */
function toCount(word: string): number {
  const w = word.toLowerCase()
  if (w === 'once') return 1
  if (w === 'twice') return 2
  return Number(w) || NUMBERS.indexOf(w) + 1
}

const DAYS = ['mon', 'tues', 'wednes', 'thurs', 'fri', 'satur', 'sun']

/** Too short to hold more than a first thought. */
export function isBrief(text: string): boolean {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return words > 0 && words < 6
}

/** A goal to stop or cut down on something, which leaves open what to do in its place. */
export function isAboutStopping(goal: string): boolean {
  return /(?<!non[- ])\b(?:stop|quit|quitting|avoid|reduce|limit|never|cut|less(?! than)|fewer(?! than)|no more|no longer|give up|giving up|(?:break|kick) (?:the|my|a) (?:\w+ )?habit)\b/i.test(
    goal,
  )
}

/** Something that scares them is in the way. Worries that sound like a health matter are left alone. */
export function isAboutFear(text: string): boolean {
  return /\b(?:scare[sd]?|scary|afraid|fears?|frighten(?:s|ed|ing)?|terrif(?:y|ies|ied|ying)|nervous|intimidat(?:es|ed|ing))\b/i.test(text)
}

/**
 * What someone said about the danger in a reason that scares them. Undefined when
 * they haven't, or when the reason has changed into one that is not about fear.
 */
export function dangerIn({ failure, danger }: { failure: string; danger?: boolean }): boolean | undefined {
  return isAboutFear(failure) ? danger : undefined
}

export function mentionsFeeling(text: string): boolean {
  return /\b(feel|feels|feeling|felt|happy|happier|happiness|joy|proud|pride|calm|calmer|peace|peaceful|relaxed|relieved|relief|confident|confidence|free|freedom|energy|energetic|energized|excited|strong|stronger|safe|secure|content|fulfilled|love|enjoy|stress|stressed|anxious|anxiety|worry|worried|worrying|dread|dreading|tired|ashamed|guilt|guilty|lonely)\b/i.test(
    text,
  )
}

export function mentionsWhenOrWhere(text: string): boolean {
  return (
    weekdaysIn(text) > 0 ||
    /\b(after|before|when|while|during|mornings?|afternoons?|evenings?|nights?|noon|lunch|breakfast|dinner|bedtime|payday|commute|weekdays?|weekends?|at home|at work|at the|in the)\b|\bat \d|\d\s?(am|pm)\b/i.test(
      text,
    )
  )
}

function weekdaysIn(text: string): number {
  return DAYS.filter((d) => new RegExp(`\\b${d}days?\\b`, 'i').test(text)).length
}

const COUNT = `[1-7]|once|twice|${NUMBER_WORD}`
/** "3 times a week", "twice a week", and ranges: "3-4 times a week", "once or twice a week". */
const TIMES_A_WEEK = new RegExp(
  `\\b(?:(${COUNT})\\s*(?:-|–|to|or)\\s*)?(?:(once|twice)|(${COUNT})\\s*(?:x|times|days|nights|mornings|evenings|sessions))\\s*(?:(?:a|per|each|every)\\s+week|/\\s*(?:week|wk)|weekly)\\b`,
  'i',
)
const EVERY_DAY = /\b(?:every\s?day|each day|daily)\b/i
const EVERY_WEEK = /\b(?:every week|each week|weekly)\b/i

/**
 * How often a habit says it happens, and the habit without those words, so a
 * later change of size can't contradict them. Null when it doesn't say.
 */
export function readFrequency(action: string): { perWeek: number; action: string } | null {
  const without = (re: RegExp) => {
    const rest = action
      .replace(re, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.])/g, '$1')
      .replace(/^[\s,.]+|[\s,]+$/g, '')
    return rest || action
  }
  const m = action.match(TIMES_A_WEEK)
  // The lower end of a range: fewer is easier to keep.
  if (m) return { perWeek: toCount(m[1] ?? m[2] ?? m[3]), action: without(TIMES_A_WEEK) }
  if (EVERY_DAY.test(action)) return { perWeek: 7, action: without(EVERY_DAY) }
  if (/\b(?:every (?:morning|afternoon|evening|night)|(?:a|per) day)\b/i.test(action)) return { perWeek: 7, action }
  const days = weekdaysIn(action)
  if (days > 0) return { perWeek: days, action }
  if (/\bweekdays\b/i.test(action)) return { perWeek: 5, action }
  if (/\bweekends\b/i.test(action)) return { perWeek: 2, action }
  if (EVERY_WEEK.test(action)) return { perWeek: 1, action: without(EVERY_WEEK) }
  return null
}

/** A time of day: "7am", "6:30", "7 o'clock", or "at 7" with nothing counted after it. */
const CLOCK = /\b\d{1,2}(?::\d{2})?\s?(?:am|pm|a\.m\.|p\.m\.|o['’]clock)(?!\w)|\b\d{1,2}:\d{2}\b|\b(?:at|by|until) \d{1,2}(?=\s*(?:$|[,.;]))/gi
const AMOUNT = new RegExp(
  `\\d|\\b(?:${NUMBER_WORD}|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|forty-five|fifty|sixty|ninety|hundred|once|twice|half|dozen)\\b` +
    `|\\ban? (?:hour|minute|mile|kilometer|page|chapter|paragraph|sentence|lap|lesson|dollar)\\b`,
  'i',
)

/**
 * Whether a weekly step says how much: "20 minutes", "one page", "an hour".
 * A time of day or how often in the week doesn't count; neither is an amount.
 */
export function saysHowMuch(...answers: (string | undefined)[]): boolean {
  return answers.some((text) => {
    const withoutClock = (text ?? '').replace(CLOCK, ' ')
    return AMOUNT.test(withoutClock.replace(TIMES_A_WEEK, ' '))
  })
}

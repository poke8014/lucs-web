// Reads a typed answer for what it already covers, so the planner only asks a
// follow-up when something is missing. Plain word rules, English only: no LLM,
// nothing leaves the device. When unsure they lean towards one optional
// question too many or too few, never towards blocking anyone.

const NUMBER_WORD = 'one|two|three|four|five|six|seven'
const NUMBERS = NUMBER_WORD.split('|')
const DAYS = ['mon', 'tues', 'wednes', 'thurs', 'fri', 'satur', 'sun']
const MONTHS =
  'january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|fall|autumn|winter'

/** "by March", "before the end of June 2027", "in 6 weeks", "by 3/15" */
const DATE_PHRASE = new RegExp(
  `\\b(?:by|in|before|until|on|end of|early|late|mid)[\\s-]+(?:the\\s+)?(?:end of\\s+)?(?:(?:${MONTHS})\\b(?:\\s+\\d{1,4}\\b)?|\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?|20\\d\\d\\b|(?:\\d+|${NUMBER_WORD}|a|the|next)\\s+(?:days?|weeks?|months?|quarter|year)\\b)`,
  'gi',
)

export function mentionsDate(text: string): boolean {
  return text.search(DATE_PHRASE) >= 0
}

function hasNumber(text: string): boolean {
  return /\d/.test(text) || new RegExp(`\\b(?:${NUMBER_WORD}|eight|nine|ten|twelve|twenty|hundred|thousand)\\b`, 'i').test(text)
}

/** Too short to hold more than a first thought. */
export function isBrief(text: string): boolean {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return words > 0 && words < 6
}

export function mentionsFeeling(text: string): boolean {
  return /\b(feel|feels|feeling|felt|happy|happier|happiness|joy|proud|pride|calm|calmer|peace|peaceful|relaxed|relieved|relief|confident|confidence|free|freedom|energy|energetic|energized|excited|strong|stronger|safe|secure|content|fulfilled|love|enjoy|stress|stressed|anxious|anxiety|worry|worried|worrying|dread|dreading|tired|ashamed|guilt|guilty|lonely)\b/i.test(
    text,
  )
}

/** A goal with no visible finish line: "get in shape", "learn Spanish". */
export function isOpenEnded(goal: string): boolean {
  if (hasNumber(goal)) return false
  return /\b(better|healthy|healthier|fit|fitter|shape|more|less|improve|happy|happier|organi[sz]ed|balance|balanced|productive|grow|learn|focus|consistent|disciplined|stronger|confident|social|be|become)\b/i.test(
    goal,
  )
}

/** Says what life looks like afterwards: "so I can keep up with my kids". */
export function describesOutcome(text: string): boolean {
  return /\b(i can|i could|able to|no longer|without|won['’]?t|don['’]?t have to|instead of|stop)\b/i.test(text)
}

/** Someone could look at it on the day and say yes or no. */
export function isCheckable(target: string): boolean {
  if (hasNumber(target.replace(DATE_PHRASE, ' '))) return true
  return /\b(finish|finished|complete|completed|publish|published|launch|launched|pass|passed|submit|submitted|sign|signed|book|booked|sell|sold|buy|bought|register|registered|move|moved|marathon|hired|graduate|certified)\b/i.test(
    target,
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

const TIMES_A_WEEK = new RegExp(
  `\\b(?:(once|twice)|(?:([1-7])|(${NUMBER_WORD}))\\s*(?:x|times|days|nights|mornings|evenings|sessions))\\s*(?:(?:a|per|each|every)\\s+week|/\\s*(?:week|wk)|weekly)\\b`,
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
  if (m) {
    const perWeek = m[1]
      ? m[1].toLowerCase() === 'once' ? 1 : 2
      : m[2] ? Number(m[2]) : NUMBERS.indexOf(m[3].toLowerCase()) + 1
    return { perWeek, action: without(TIMES_A_WEEK) }
  }
  if (EVERY_DAY.test(action)) return { perWeek: 7, action: without(EVERY_DAY) }
  if (/\b(?:every (?:morning|afternoon|evening|night)|(?:a|per) day)\b/i.test(action)) return { perWeek: 7, action }
  const days = weekdaysIn(action)
  if (days > 0) return { perWeek: days, action }
  if (/\bweekdays\b/i.test(action)) return { perWeek: 5, action }
  if (/\bweekends\b/i.test(action)) return { perWeek: 2, action }
  if (EVERY_WEEK.test(action)) return { perWeek: 1, action: without(EVERY_WEEK) }
  return null
}

/** The risk already comes with a response: "work gets busy, then I'll walk instead". */
export function includesPlan(text: string): boolean {
  return /\b(i['’]?ll|i will|then i|instead i)\b/i.test(text)
}

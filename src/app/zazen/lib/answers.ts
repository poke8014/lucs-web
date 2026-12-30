// Everything written about one goal, a row for each step that can be opened to
// change it. A row without lines was skipped, and the page says so. Pure logic.

import { finishLine, firstTimeLine, ifThenLine } from './card'
import { formatLong, formatMonth } from './dates'
import { activeHabits } from './plan'
import { describeHabit } from './rules'
import { namedMilestones } from './stamps'
import type { Goal, Habit, StepId } from './types'

export interface AnswerRow {
  step: StepId
  label: string
  lines: string[]
}

/** The line with its label, or nothing when there is no answer. */
function labelled(label: string, text: string | undefined): string[] {
  return text?.trim() ? [`${label}: ${text.trim()}`] : []
}

function habitLines(h: Habit): string[] {
  return [
    describeHabit(h),
    ...labelled('When', h.cue),
    ...labelled('To enjoy it', h.enjoyment),
    ...labelled('Earned by doing it', h.reward),
    ...(h.focusMonth ? [`Focus habit for ${formatMonth(h.focusMonth)}`] : []),
  ]
}

export function answersFor(goal: Goal): AnswerRow[] {
  const habits = activeHabits(goal).filter((h) => h.action.trim())
  const { target } = goal
  const rows: AnswerRow[] = [
    { step: 'first_goal', label: 'The goal', lines: [goal.title] },
    { step: 'why', label: 'Why', lines: [...labelled('Instead', goal.instead), ...goal.why] },
    {
      step: 'target',
      label: 'In 13 weeks',
      lines: [
        ...(target?.text.trim() ? [finishLine(target), `By ${formatLong(target.due)}`] : []),
        ...goal.milestones
          .filter((m) => m.title.trim())
          .map((m) => `Later: ${m.title.trim()}${m.due ? `, by ${formatLong(m.due)}` : ''}`),
      ],
    },
    { step: 'habits', label: 'Weekly steps', lines: habits.flatMap(habitLines) },
    { step: 'worst_day', label: 'On a rough day', lines: habits.map((h) => h.minimumVersion) },
    {
      step: 'premortem',
      label: 'What could get in the way',
      lines: goal.premortem
        .filter((e) => e.failure.trim())
        .map((e) => (e.ifThen?.trim() ? ifThenLine(e.failure, e.ifThen) : e.failure)),
    },
    {
      step: 'first_time',
      label: 'First time',
      lines: [...(goal.firstTime ? [firstTimeLine(goal.firstTime)] : []), ...labelled('Showing it to', goal.witness)],
    },
    {
      step: 'identity',
      label: 'Once it is done',
      lines: [
        goal.endResult ?? '',
        ...labelled('It feels', goal.feeling),
        ...goal.identity.filter((x) => x.trim()).map((x) => `I’m someone who ${x.trim()}`),
      ],
    },
    {
      step: 'stamps',
      label: 'Milestones',
      lines: [...namedMilestones(goal), ...labelled('When the stamp card is full', goal.celebration)],
    },
  ]
  return (
    rows
      .map((r) => ({ ...r, lines: r.lines.map((l) => l.trim()).filter(Boolean) }))
      // Not asked since 2026-12-30, when the ideal self took its place. Older answers can still be changed.
      .filter((r) => r.step !== 'identity' || r.lines.length > 0)
  )
}

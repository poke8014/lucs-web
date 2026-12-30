// Every question about one goal with its answer, in the order they were asked:
// the page that ends setting up a goal, and the way in to change an answer later.
// The cards hold only a few of these (lib/card.ts). A question that was passed
// over keeps its place without lines, and the page says so. Pure logic.

import { asksFor, type AskId } from './asks'
import { sentenceCase } from './card'
import { isAboutFear } from './clarity'
import { formatDay, formatLong, formatMonth } from './dates'
import { activeHabits } from './plan'
import { CHECKABLE, DANGER, QUESTIONS } from './questions'
import { formatAmount, formatFrequency } from './rules'
import { namedMilestones } from './stamps'
import type { Goal, Habit, PremortemEntry, StepId } from './types'

export interface AnswerLine {
  /** Printed in front, where a question has several blanks. */
  label?: string
  text: string
}

export interface Answer {
  /** Where to go to change it: a step, and its question if it has more than one. */
  step: StepId
  ask?: AskId
  question: string
  /** A group for each thing that was named, such as each weekly step. */
  groups: AnswerLine[][]
}

type Loose = string | undefined | { label: string; text: string | undefined }

/** The lines that say something. */
function lines(...all: Loose[]): AnswerLine[] {
  return all.flatMap((line) => {
    const { label, text } = typeof line === 'object' ? line : { label: undefined, text: line }
    return text?.trim() ? [{ ...(label && { label }), text: text.trim() }] : []
  })
}

function habitLines(h: Habit): AnswerLine[] {
  return lines(
    { label: 'When', text: h.cue },
    { label: 'I will', text: h.action },
    { label: 'Each time', text: h.amount === undefined ? undefined : formatAmount(h.amount, h.unit) },
    sentenceCase(formatFrequency(h.perWeek)),
    { label: 'To enjoy it', text: h.enjoyment },
    { label: 'Earned by doing it', text: h.reward },
    { label: 'Focus for', text: h.focusMonth && formatMonth(h.focusMonth) },
  )
}

/** A reason and its way back. One that scares them was asked about the danger first. */
function riskAnswers({ failure, ifThen, danger }: PremortemEntry): Answer[] {
  const wayBack = (question: string, answer: string | undefined): Answer => ({
    step: 'premortem',
    ask: 'response',
    question,
    groups: [lines(answer)],
  })
  const risk: Answer = { step: 'premortem', ask: 'risk', question: QUESTIONS.risk, groups: [lines(failure)] }
  if (!isAboutFear(failure)) return [risk, wayBack(QUESTIONS.response, ifThen)]
  const tapped = wayBack(QUESTIONS.danger, danger === undefined ? undefined : danger ? DANGER.yes : DANGER.no)
  // The question after it depends on the tap.
  if (danger === undefined && !ifThen?.trim()) return [risk, tapped]
  return [risk, tapped, wayBack(danger ? QUESTIONS.safe : QUESTIONS.anyway, ifThen)]
}

export function answersFor(goal: Goal, withFriends = false): Answer[] {
  const { target } = goal
  const habits = activeHabits(goal).filter((h) => h.action.trim())
  const asked = (step: StepId, ask: AskId) => asksFor(step, goal, withFriends).includes(ask)
  const milestones = namedMilestones(goal)
  const risks = goal.premortem.filter((e) => e.failure.trim())

  const answers: (Answer | false)[] = [
    { step: 'first_goal', question: QUESTIONS.first_goal, groups: [lines(goal.title)] },
    asked('why', 'instead') && { step: 'why', ask: 'instead', question: QUESTIONS.instead, groups: [lines(goal.instead)] },
    { step: 'why', ask: 'why', question: QUESTIONS.why, groups: [lines(goal.why[0])] },
    asked('why', 'deeper') && { step: 'why', ask: 'deeper', question: QUESTIONS.deeper, groups: [lines(...goal.why.slice(1))] },

    {
      step: 'target',
      ask: 'target',
      question: QUESTIONS.target,
      groups: [
        target?.text.trim()
          ? lines(
              target.text,
              { label: 'A number to check', text: target.amount === undefined ? undefined : formatAmount(target.amount, target.unit) },
              { label: 'By', text: formatLong(target.due) },
            )
          : [],
      ],
    },
    target?.checkable !== undefined && {
      step: 'target',
      ask: 'target',
      question: QUESTIONS.checkable,
      groups: [lines(target.checkable ? CHECKABLE.yes : CHECKABLE.no)],
    },
    (asked('target', 'proof') || !!target?.proof?.trim()) && {
      step: 'target',
      ask: 'proof',
      question: QUESTIONS.proof,
      groups: [lines(target?.proof)],
    },
    goal.milestones.some((m) => m.title.trim()) && {
      step: 'target',
      question: 'Checkpoints for the rest of the year',
      groups: goal.milestones.map((m) => lines(m.title, { label: 'By', text: m.due && formatLong(m.due) })),
    },
    // How often, and the follow-up about when, are answered in the same lines.
    { step: 'habits', ask: 'action', question: QUESTIONS.action, groups: habits.map(habitLines) },

    {
      step: 'worst_day',
      question: QUESTIONS.worst_day,
      groups: habits.map((h) => (habits.length > 1 ? lines({ label: `${h.action.trim()}:`, text: h.minimumVersion }) : lines(h.minimumVersion))),
    },
    ...(risks.length > 0
      ? risks.flatMap(riskAnswers)
      : [{ step: 'premortem', ask: 'risk', question: QUESTIONS.risk, groups: [] } satisfies Answer]),
    { step: 'first_time', ask: 'first', question: QUESTIONS.first, groups: [lines(goal.firstTime && formatDay(goal.firstTime.date))] },
    (asked('first_time', 'witness') || !!goal.witness?.trim()) && {
      step: 'first_time',
      ask: 'witness',
      question: QUESTIONS.witness,
      groups: [lines(goal.witness)],
    },

    // The stamp card comes after this page. Once it is made, its answers are here too.
    (milestones.length > 0 || !!goal.celebration?.trim()) && {
      step: 'stamps',
      ask: 'milestones',
      question: QUESTIONS.milestones,
      groups: milestones.map((m) => lines(m)),
    },
    !!goal.celebration?.trim() && {
      step: 'stamps',
      ask: 'celebrate',
      question: QUESTIONS.celebrate,
      groups: [lines(goal.celebration)],
    },

    // Not asked since 2026-12-30. Older answers can still be changed.
    !!goal.endResult?.trim() && { step: 'identity', ask: 'picture', question: QUESTIONS.picture, groups: [lines(goal.endResult)] },
    !!goal.feeling?.trim() && { step: 'identity', ask: 'feeling', question: QUESTIONS.feeling, groups: [lines(goal.feeling)] },
    goal.identity.some((x) => x.trim()) && {
      step: 'identity',
      ask: 'who',
      question: QUESTIONS.who,
      groups: goal.identity.map((text) => lines({ label: 'I’m someone who', text })),
    },
  ]
  return answers.flatMap((a) => (a ? [{ ...a, groups: a.groups.filter((g) => g.length > 0) }] : []))
}

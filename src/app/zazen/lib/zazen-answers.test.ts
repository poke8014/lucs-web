import { describe, expect, it } from 'vitest'
import { answersFor, type Answer } from './answers'
import { newGoal, newHabit } from './plan'
import { QUESTIONS } from './questions'
import type { Goal } from './types'

const NOW = '2026-12-29T12:00:00.000Z'

const FULL: Goal = {
  ...newGoal('Run a 5K', NOW),
  why: ['More energy', 'Keep up with my kids'],
  target: { text: 'Run 5 km without stopping', due: '2027-03-30', checkable: true },
  habits: [
    { ...newHabit('run around the park'), id: 'h', perWeek: 3, minimumVersion: 'put my shoes on', cue: 'after work' },
    { ...newHabit('swim'), id: 'old', minimumVersion: 'float', retiredAt: NOW },
  ],
  premortem: [{ id: 'a', failure: 'motivation', ifThen: 'ask Maya to come' }],
  firstTime: { date: '2026-12-30' },
}

/** Each question with its answer as someone reads it. */
function read(answers: Answer[]): [string, string][] {
  return answers.map((a) => [a.question, a.groups.map((g) => g.map((l) => (l.label ? `${l.label} ${l.text}` : l.text)).join(' / ')).join(' | ')])
}

describe('every question with its answer', () => {
  it('follows the order they were asked in, in the words of the question', () => {
    expect(read(answersFor(FULL))).toEqual([
      ['What is one thing you want to make happen?', 'Run a 5K'],
      ['Why does it matter to you?', 'More energy'],
      ['And why does that matter?', 'Keep up with my kids'],
      ['What will be true 13 weeks from now?', 'Run 5 km without stopping / By March 30, 2027'],
      ['Would a friend be able to tell if you got there?', 'Yes, easily'],
      ['When, where and what will you do?', 'When after work / I will run around the park / 3 times a week'],
      ['What does just showing up look like?', 'put my shoes on'],
      ['What will most likely get in the way?', 'motivation'],
      ['If that happens, how will you get back to it?', 'ask Maya to come'],
      ['When is the first time?', 'Wednesday, December 30'],
    ])
  })

  it('asks friends who will check in on them', () => {
    expect(read(answersFor({ ...FULL, witness: 'Sam' }, true)).at(-1)).toEqual([QUESTIONS.witness, 'Sam'])
    expect(read(answersFor(FULL, true)).at(-1)).toEqual([QUESTIONS.witness, ''])
    expect(read(answersFor(FULL)).map(([q]) => q)).not.toContain(QUESTIONS.witness)
  })

  it('keeps a place for a question that was passed over, and none for one that never came up', () => {
    const answers = answersFor({ ...newGoal('Read more', NOW), habits: [{ ...newHabit(''), id: 'h' }] })
    expect(answers.filter((a) => a.groups.length === 0).map((a) => a.question)).toEqual([
      QUESTIONS.why,
      QUESTIONS.target,
      QUESTIONS.action,
      QUESTIONS.worst_day,
      QUESTIONS.risk,
      QUESTIONS.first,
    ])
    expect(answers).toHaveLength(7)
  })

  it('leads each answer to the question that changes it', () => {
    expect(answersFor(FULL).map((a) => a.ask ?? a.step)).toEqual([
      'first_goal', 'why', 'deeper', 'target', 'target', 'action', 'worst_day', 'risk', 'response', 'first',
    ])
  })
})

describe('something that scares them', () => {
  const answers = (patch: object) =>
    read(answersFor({ ...FULL, premortem: [{ id: 'a', failure: 'It scares me', ...patch }] })).slice(7, -1)

  it('shows the question about the danger, and the one that followed it', () => {
    expect(answers({ danger: true, ifThen: 'Go with a friend' })).toEqual([
      [QUESTIONS.risk, 'It scares me'],
      [QUESTIONS.danger, 'Yes'],
      [QUESTIONS.safe, 'Go with a friend'],
    ])
    expect(answers({ danger: false, ifThen: 'Stay ten minutes' }).slice(1)).toEqual([
      [QUESTIONS.danger, 'No, it is only uncomfortable'],
      [QUESTIONS.anyway, 'Stay ten minutes'],
    ])
    expect(answers({})).toEqual([[QUESTIONS.risk, 'It scares me'], [QUESTIONS.danger, '']])
  })

  it('drops the danger once the reason is about something else', () => {
    expect(answers({ failure: 'It rains', danger: true, ifThen: 'Go anyway' })).toEqual([
      [QUESTIONS.risk, 'It rains'],
      [QUESTIONS.response, 'Go anyway'],
    ])
  })
})

describe('answers from the full forms and older plans', () => {
  it('loses none of them', () => {
    const text = JSON.stringify(
      answersFor({
        ...FULL,
        instead: 'Have fruit',
        why: ['a', 'b', 'the third why'],
        target: { ...FULL.target!, amount: 5, unit: 'km', proof: 'A photo at the finish' },
        milestones: [{ id: 'm', title: 'Sign up', due: '2027-06-01' }, { id: 'n', title: ' ' }],
        habits: [
          { ...newHabit('run'), id: 'h', cue: 'I get home', amount: 20, unit: 'minutes', enjoyment: 'a podcast', reward: 'a good coffee', focusMonth: '2027-01' },
          { ...newHabit('stretch'), id: 'h2', minimumVersion: 'one minute' },
        ],
        premortem: [...FULL.premortem, { id: 'b', failure: 'I get sick' }],
        witness: 'Sam',
        endResult: 'I ran the whole way',
        feeling: 'Proud',
        identity: ['runs in the rain', ' '],
        stampSteps: ['', 'Run 2 km'],
        celebration: 'Dinner out',
      }),
    )
    for (const answer of [
      'Have fruit', 'the third why', '5 km', 'A photo at the finish', 'Sign up', 'June 1, 2027', '20 minutes', 'a podcast', 'a good coffee', 'January',
      'stretch', 'one minute', 'I get sick', 'Sam', 'I ran the whole way', 'Proud', 'runs in the rain', 'Run 2 km', 'Dinner out',
    ]) {
      expect(text, answer).toContain(answer)
    }
  })

  it('keeps several weekly steps apart', () => {
    const steps = answersFor({ ...FULL, habits: [newHabit('run'), newHabit('stretch')] }).find((a) => a.ask === 'action')
    expect(steps?.groups).toHaveLength(2)
  })
})

import { describe, expect, it } from 'vitest'
import { cardFor, COMMON_RISKS, ifThenLine, planSentence, stampCardFor } from './card'
import { newGoal, newHabit } from './plan'
import type { Goal } from './types'

const goal = (patch: Partial<Goal>): Goal => ({ ...newGoal('Save $5,000', '2026-12-28T12:00:00.000Z'), ...patch })

describe('the sentence on the front', () => {
  const say = (cue: string | undefined, action: string) => planSentence({ cue, action })
  it('reads as one sentence, however the blanks were filled in', () => {
    const want = "When I pour Monday's coffee, I will move $125 to savings."
    expect(say("I pour Monday's coffee", 'move $125 to savings')).toBe(want)
    expect(say("When I pour Monday's coffee,", 'I will move $125 to savings.')).toBe(want)
    expect(say('The alarm rings', 'Run')).toBe('When the alarm rings, I will run.')
  })

  it('drops the "When" for a time or place that is not a clause', () => {
    expect(say('before work', 'run')).toBe('Before work, I will run.')
    expect(say('Monday morning, right after payday', 'move $25')).toBe('Monday morning, right after payday, I will move $25.')
    expect(say(undefined, 'Run')).toBe('I will run.')
  })
})

describe('the if-then line', () => {
  it('reads well with every common reason', () => {
    for (const risk of COMMON_RISKS) expect(ifThenLine(risk, 'Start again on Monday')).toMatch(/^If (?:[a-z]|I\b).*: start again on Monday\.$/)
    expect(ifThenLine('It scares me', 'Go with a friend')).toBe('If it scares me: go with a friend.')
    expect(ifThenLine("I'm tired", 'IT stays off after nine')).toBe("If I'm tired: IT stays off after nine.")
    expect(ifThenLine('Work gets busy.', "I'll run on Saturdays")).toBe('If work gets busy: run on Saturdays.')
  })
})

describe('cardFor', () => {
  it('holds every answer someone needs', () => {
    const card = cardFor(
      goal({
        why: ['money', 'So a car repair is an errand'],
        target: { text: 'Feel secure', checkable: false, proof: '$1,500 in the account', due: '2027-04-05' },
        habits: [
          { ...newHabit('move $125 to savings'), cue: 'I pour coffee', perWeek: 1, minimumVersion: 'move $5' },
          { ...newHabit('old one'), retiredAt: 'x' },
        ],
        premortem: [
          { id: 'a', failure: 'No plan for this one' },
          { id: 'b', failure: 'A bill eats it', ifThen: 'Move $20 that week' },
        ],
        firstTime: { date: '2027-01-04' },
        witness: 'Sam',
      }),
    )
    expect(card).toEqual({
      steps: [{ sentence: 'When I pour coffee, I will move $125 to savings.', often: 'once a week', rough: 'move $5' }],
      ifThen: 'If a bill eats it: move $20 that week.',
      firstTime: 'Monday, January 4',
      goal: 'Save $5,000',
      instead: undefined,
      why: 'So a car repair is an errand',
      by: 'By April 5, 2027: $1,500 in the account',
      witness: 'Sam',
    })
  })

  it('leaves out what was left blank', () => {
    const card = cardFor(goal({ habits: [newHabit('Run')] }))
    expect(card.steps[0].rough).toBeUndefined()
    expect([card.ifThen, card.firstTime, card.why, card.by, card.witness]).toEqual(Array(5).fill(undefined))
  })
})

describe('stampCardFor', () => {
  it('keeps a spot for every milestone, blank ones too', () => {
    const card = stampCardFor(
      goal({ stampCount: 5, stampSteps: ['Open the account', ' ', '$2,500 saved'], witness: 'Sam', celebration: 'Dinner by the water' }),
    )
    expect(card).toEqual({
      goal: 'Save $5,000',
      spots: ['Open the account', '', '$2,500 saved', '', ''],
      witness: 'Sam',
      celebration: 'Dinner by the water',
    })
  })
})

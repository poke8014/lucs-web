import { describe, expect, it } from 'vitest'
import { answersFor } from './answers'
import { newGoal, newHabit } from './plan'
import type { Goal } from './types'

const NOW = '2026-12-29T12:00:00.000Z'

const FULL: Goal = {
  ...newGoal('Run a 5K', NOW),
  why: ['More energy', 'Keep up with my kids'],
  target: { text: 'Run 5 km without stopping', due: '2027-03-30' },
  habits: [
    { ...newHabit('run around the park'), id: 'h', perWeek: 3, minimumVersion: 'put my shoes on', cue: 'after work' },
    { ...newHabit('swim'), id: 'old', minimumVersion: 'float', retiredAt: NOW },
  ],
  premortem: [
    { id: 'a', failure: 'it rains', ifThen: 'I will do the video at home' },
    { id: 'b', failure: 'I get sick' },
  ],
  firstTime: { date: '2026-12-30' },
  witness: 'Sam',
  endResult: 'I ran the whole way.',
  feeling: 'Proud',
  identity: ['runs in the rain', ' '],
  stampSteps: ['', 'Run 2 km'],
  celebration: 'Dinner out',
}

function lines(goal: Goal): Record<string, string[]> {
  return Object.fromEntries(answersFor(goal).map((r) => [r.step, r.lines]))
}

describe('answers', () => {
  it('shows every answer once, under the step that changes it', () => {
    expect(lines(FULL)).toEqual({
      first_goal: ['Run a 5K'],
      why: ['More energy', 'Keep up with my kids'],
      target: ['Run 5 km without stopping', 'By March 30, 2027'],
      habits: ['run around the park, 3 times a week', 'When: after work'],
      worst_day: ['put my shoes on'],
      premortem: ['If it rains: do the video at home.', 'I get sick'],
      first_time: ['Wednesday, December 30', 'Showing it to: Sam'],
      identity: ['I ran the whole way.', 'It feels: Proud', 'I’m someone who runs in the rain'],
      stamps: ['Run 2 km', 'When the stamp card is full: Dinner out'],
    })
  })

  it('keeps a row for every question that was skipped, and none for one that is no longer asked', () => {
    const rows = answersFor({ ...newGoal('Read more', NOW), habits: [{ ...newHabit(''), id: 'h' }] })
    expect(rows).toHaveLength(8)
    expect(rows.map((r) => r.step)).not.toContain('identity')
    expect(rows.filter((r) => r.lines.length > 0).map((r) => r.step)).toEqual(['first_goal'])
  })
})

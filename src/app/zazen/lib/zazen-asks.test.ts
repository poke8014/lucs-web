import { describe, expect, it } from 'vitest'
import { asksFor, currentAsk, lastAsk, neighborAsk } from './asks'
import { isCheckable, mentionsDate, mentionsWhenOrWhere, readFrequency } from './clarity'
import { newGoal, newHabit } from './plan'
import type { Goal } from './types'

const goal = (patch: Partial<Goal>): Goal => ({ ...newGoal('Run a 10k', '2026-12-26T12:00:00.000Z'), ...patch })

describe('why follow-ups', () => {
  it('asks nothing more after a full answer', () => {
    expect(asksFor('why', goal({ why: ['So I have energy to keep up with my kids'] }))).toEqual(['why'])
  })

  it('digs into a brief answer, and stops once that covers the feeling', () => {
    expect(asksFor('why', goal({ why: ['For my health'] }))).toEqual(['why', 'deeper', 'feeling'])
    expect(asksFor('why', goal({ why: ['For my health', 'I am tired of being tired'] }))).toEqual(['why', 'deeper'])
  })

  it('asks for a picture when the goal has no finish line, unless the why gives one', () => {
    const title = 'Get in shape'
    expect(asksFor('why', goal({ title, why: ['I sit at a desk for most of the day'] }))).toContain('picture')
    expect(asksFor('why', goal({ title, why: ['So I can play football with my son again'] }))).not.toContain('picture')
  })

  it('never asks more than two, but keeps questions already answered', () => {
    expect(asksFor('why', goal({ title: 'Be healthier', why: ['My doctor'] }))).toEqual(['why', 'deeper', 'picture'])
    expect(asksFor('why', goal({ title: 'Be healthier', why: ['My doctor'], feeling: 'Light' }))).toContain('feeling')
  })
})

describe('target follow-ups', () => {
  const target = (text: string) => goal({ target: { text, due: '2027-03-26' } })
  it('asks for a number only when nothing can be checked', () => {
    expect(asksFor('target', target('Run 5 km without stopping'))).toEqual(['target'])
    expect(asksFor('target', target('Finish the first draft'))).toEqual(['target'])
    expect(asksFor('target', target('Save some money'))).toEqual(['target', 'number'])
  })

  it('asks for the day when a date is mentioned, and does not take the date for a measure', () => {
    expect(asksFor('target', target('Save more by March 2027'))).toEqual(['target', 'number', 'date'])
    expect(mentionsDate('I may run in the park')).toBe(false)
    expect(isCheckable('Feel better in 6 weeks')).toBe(false)
  })
})

describe('habit follow-ups', () => {
  const habit = (action: string) => goal({ habits: [newHabit(action)] })
  it('asks only for what the habit leaves out', () => {
    expect(asksFor('habits', habit('Run'))).toEqual(['action', 'times', 'cue', 'sure'])
    expect(asksFor('habits', habit('Run 3 times a week'))).toEqual(['action', 'cue', 'sure'])
    expect(asksFor('habits', habit('Run on Mondays and Thursdays'))).toEqual(['action', 'sure'])
    expect(asksFor('habits', habit('Stretch every day after breakfast'))).toEqual(['action', 'sure'])
  })

  it('reads how often, and lifts it out of the words', () => {
    expect(readFrequency('Run three times a week')).toEqual({ perWeek: 3, action: 'Run' })
    expect(readFrequency('Run 3x/week, before work')).toEqual({ perWeek: 3, action: 'Run, before work' })
    expect(readFrequency('Call home twice a week')).toEqual({ perWeek: 2, action: 'Call home' })
    expect(readFrequency('Read daily')).toEqual({ perWeek: 7, action: 'Read' })
    expect(readFrequency('Run on Mondays and Thursdays')).toEqual({ perWeek: 2, action: 'Run on Mondays and Thursdays' })
    expect(readFrequency('Run 5 km a week')).toBeNull()
    expect(readFrequency('Daily')).toEqual({ perWeek: 7, action: 'Daily' })
  })

  it('knows a time or place when it sees one', () => {
    expect(mentionsWhenOrWhere('Walk at 7am')).toBe(true)
    expect(mentionsWhenOrWhere('Walk')).toBe(false)
  })
})

describe('premortem follow-ups', () => {
  const risk = (failure: string) => goal({ premortem: [{ id: 'r', failure }] })
  it('asks for a response only to a risk that has none', () => {
    expect(asksFor('premortem', goal({}))).toEqual(['risk'])
    expect(asksFor('premortem', risk('Work gets busy'))).toEqual(['risk', 'response'])
    expect(asksFor('premortem', risk("If work gets busy I'll walk instead"))).toEqual(['risk'])
  })
})

describe('moving between questions', () => {
  it('walks forward and back over the ones worth asking', () => {
    const g = goal({ why: ['For my health'] })
    expect(neighborAsk('why', 'why', g, 1)).toBe('deeper')
    expect(neighborAsk('why', 'deeper', g, 1)).toBe('feeling')
    expect(neighborAsk('why', 'feeling', g, 1)).toBeUndefined()
    expect(neighborAsk('why', 'feeling', g, -1)).toBe('deeper')
    expect(lastAsk('why', g)).toBe('feeling')
  })

  it('falls back to the first question, and leaves one-question steps alone', () => {
    expect(currentAsk('why', 'nonsense')).toBe('why')
    expect(currentAsk('why', 'cue')).toBe('why')
    expect(currentAsk('identity', null)).toBeNull()
  })

  it('keeps every question after going back to a step', () => {
    expect(lastAsk('stamps', goal({}))).toBe('celebrate')
    expect(lastAsk('stamps', goal({}))).toBe('celebrate')
    expect(asksFor('stamps', goal({}))).toEqual(['steps', 'celebrate'])
  })

  it('writes the cards before sharing them', () => {
    expect(asksFor('cards', goal({}))).toEqual(['write', 'share'])
  })
})

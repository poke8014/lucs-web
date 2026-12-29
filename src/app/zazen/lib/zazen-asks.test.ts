import { describe, expect, it } from 'vitest'
import { asksFor, currentAsk, lastAsk, neighborAsk } from './asks'
import { mentionsWhenOrWhere, readFrequency } from './clarity'
import { newGoal, newHabit } from './plan'
import type { Goal } from './types'

const goal = (patch: Partial<Goal>): Goal => ({ ...newGoal('Run a 10k', '2026-12-26T12:00:00.000Z'), ...patch })

describe('why follow-ups', () => {
  it('asks nothing more after a full answer', () => {
    expect(asksFor('why', goal({ why: ['So I can keep up with my kids all day'] }))).toEqual(['why'])
  })

  it('digs into a brief answer, and keeps the question once it is answered', () => {
    expect(asksFor('why', goal({ why: ['For my health'] }))).toEqual(['why', 'deeper'])
    expect(asksFor('why', goal({ why: ['So I can keep up with my kids', 'I miss it'] }))).toEqual(['why', 'deeper'])
  })
})

describe('target', () => {
  it('is one question, whatever the answer', () => {
    for (const text of ['Save some money', 'Save more by March 2027']) {
      expect(asksFor('target', goal({ target: { text, due: '2027-03-26' } }))).toEqual(['target'])
    }
    expect(currentAsk('target', null)).toBe('target')
  })
})

describe('looking ahead to the goal being done', () => {
  it('asks how it feels only when no answer has said so', () => {
    expect(asksFor('identity', goal({ why: ['My doctor said so'] }))).toEqual(['picture', 'feeling', 'who'])
    expect(asksFor('identity', goal({ why: ['So I stop feeling tired'] }))).toEqual(['picture', 'who'])
    expect(asksFor('identity', goal({ endResult: 'I am proud of my story' }))).toEqual(['picture', 'who'])
    expect(asksFor('identity', goal({ endResult: 'I am proud of it', feeling: 'Calm' }))).toContain('feeling')
  })
})

describe('habit follow-ups', () => {
  const habit = (action: string) => goal({ habits: [newHabit(action)] })
  it('asks only for what the habit leaves out', () => {
    expect(asksFor('habits', habit('Run'))).toEqual(['action', 'cue'])
    expect(asksFor('habits', habit('Run 3 times a week'))).toEqual(['action', 'cue'])
    expect(asksFor('habits', habit('Run on Mondays and Thursdays'))).toEqual(['action'])
    expect(asksFor('habits', habit('Stretch every day after breakfast'))).toEqual(['action'])
  })

  it('asks when and where if any of several steps leaves it out', () => {
    const steps = (...actions: string[]) => asksFor('habits', goal({ habits: actions.map(newHabit) }))
    expect(steps('Run before work', 'Stretch')).toEqual(['action', 'cue'])
    expect(steps('Run before work', 'Stretch after dinner', '')).toEqual(['action'])
  })

  it('takes the lower end of a range', () => {
    expect(readFrequency('Run 3-4 times a week')).toEqual({ perWeek: 3, action: 'Run' })
    expect(readFrequency('Call home once or twice a week')).toEqual({ perWeek: 1, action: 'Call home' })
    expect(readFrequency('Read for 10-20 minutes 3 times a week')).toEqual({ perWeek: 3, action: 'Read for 10-20 minutes' })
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
    expect(neighborAsk('why', 'deeper', g, 1)).toBeUndefined()
    expect(neighborAsk('why', 'deeper', g, -1)).toBe('why')
    expect(lastAsk('why', g)).toBe('deeper')
    expect(neighborAsk('identity', 'who', g, -1)).toBe('feeling')
  })

  it('falls back to the first question, and leaves one-question steps alone', () => {
    expect(currentAsk('why', 'nonsense')).toBe('why')
    expect(currentAsk('why', 'cue')).toBe('why')
    expect(currentAsk('worst_day', null)).toBeNull()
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

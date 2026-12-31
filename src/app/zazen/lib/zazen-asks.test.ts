import { describe, expect, it } from 'vitest'
import { asksFor, currentAsk, lastAsk, neighborAsk } from './asks'
import { isAboutFear, isAboutStopping, mentionsWhenOrWhere, readFrequency, saysHowMuch } from './clarity'
import { newGoal, newHabit } from './plan'
import { COMMON_RISKS } from './questions'
import type { Goal, Target } from './types'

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
  const target = (older: Partial<Target>) => goal({ target: { text: 'Get fitter', due: '2027-03-26', ...older } })
  it('is one question, and older plans keep the one they answered after it', () => {
    expect(asksFor('target', target({}))).toEqual(['target'])
    expect(asksFor('target', target({ checkable: false }))).toEqual(['target'])
    expect(asksFor('target', target({ checkable: false, proof: 'Ten photos' }))).toEqual(['target', 'proof'])
    expect(currentAsk('target', null, goal({}))).toBe('target')
  })
})

describe('goals to stop something', () => {
  it('asks what to do instead, before the why', () => {
    const g = goal({ title: 'Eat less sugar', why: ['For my health'] })
    expect(asksFor('why', g)).toEqual(['instead', 'why', 'deeper'])
    expect(currentAsk('why', null, g)).toBe('instead')
    expect(currentAsk('why', null, goal({}))).toBe('why')
  })

  it('tells stopping from starting', () => {
    for (const t of ['Eat less sugar', 'Quit smoking', 'Stop scrolling in bed', 'Cut down on coffee', 'No more takeout', 'Kick my nail habit']) {
      expect(isAboutStopping(t), t).toBe(true)
    }
    for (const t of ['Run 5 km without stopping', 'Run 5k in less than 30 minutes', 'Swim non-stop for an hour', 'Learn Spanish', 'Save $5,000']) {
      expect(isAboutStopping(t), t).toBe(false)
    }
  })
})

describe('the first time', () => {
  it('asks for a witness only when planning with friends', () => {
    expect(asksFor('first_time', goal({}))).toEqual(['first'])
    expect(asksFor('first_time', goal({}), true)).toEqual(['first', 'witness'])
    expect(neighborAsk('first_time', 'first', goal({}), 1, true)).toBe('witness')
  })
})

describe('the stamp card', () => {
  it('asks for the first and the halfway milestone before the whole list', () => {
    expect(asksFor('stamps', goal({}))).toEqual(['first_milestone', 'halfway', 'milestones', 'celebrate'])
    expect(currentAsk('stamps', null, goal({}))).toBe('first_milestone')
    expect(lastAsk('stamps', goal({}))).toBe('celebrate')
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

  it('does not ask again once the first card has a when', () => {
    expect(asksFor('habits', goal({ habits: [{ ...newHabit('Run'), cue: 'I get home' }] }))).toEqual(['action'])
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
  it('asks how to get back whenever something got in the way', () => {
    expect(asksFor('premortem', goal({}))).toEqual(['risk'])
    expect(asksFor('premortem', risk('Work gets busy'))).toEqual(['risk', 'response'])
    expect(asksFor('premortem', risk("I'll forget"))).toEqual(['risk', 'response'])
  })
})

describe('something that scares people', () => {
  it('is told apart from the other common reasons', () => {
    expect(COMMON_RISKS.filter(isAboutFear)).toEqual(['It scares me'])
  })

  it('is heard in their own words too', () => {
    for (const t of ["I'm scared of looking stupid", 'I get nervous', 'fear of falling', 'The gym intimidates me', 'Heights terrify me']) {
      expect(isAboutFear(t), t).toBe(true)
    }
    for (const t of ['Work gets busy', 'My anxiety flares up', 'I get a panic attack', 'Scarce time']) {
      expect(isAboutFear(t), t).toBe(false)
    }
  })

  it('takes no extra question: it changes the one about the way back', () => {
    expect(asksFor('premortem', goal({ premortem: [{ id: 'r', failure: 'It scares me' }] }))).toEqual(['risk', 'response'])
  })
})

describe('a follow-up opened without the answer it builds on', () => {
  it('goes back to that question', () => {
    expect(currentAsk('target', 'proof', goal({}))).toBe('target')
    expect(currentAsk('habits', 'cue', goal({ habits: [newHabit(' ')] }))).toBe('action')
    expect(currentAsk('premortem', 'response', goal({}))).toBe('risk')
  })

  it('never asks how to get back from a reason that was cleared', () => {
    const g = goal({ premortem: [{ id: 'r', failure: ' ', ifThen: 'Start again on Monday' }] })
    expect(asksFor('premortem', g)).toEqual(['risk'])
    expect(currentAsk('premortem', 'response', g)).toBe('risk')
  })

  it('stays put once the answer is there', () => {
    expect(currentAsk('target', 'proof', goal({ target: { text: 'Get fitter', due: '2027-03-26' } }))).toBe('proof')
    expect(currentAsk('habits', 'cue', goal({ habits: [{ ...newHabit('Run'), cue: 'I get home' }] }))).toBe('cue')
    expect(currentAsk('premortem', 'response', goal({ premortem: [{ id: 'r', failure: 'It rains' }] }))).toBe('response')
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
    expect(currentAsk('why', 'nonsense', goal({}))).toBe('why')
    expect(currentAsk('why', 'cue', goal({}))).toBe('why')
    expect(currentAsk('worst_day', null, goal({}))).toBeNull()
  })
})

describe('how much a step is', () => {
  it('finds an amount in figures or words, in either answer', () => {
    for (const t of ['run for 20 minutes', 'run 5k', 'move $125 to savings', 'write one page', 'read for an hour', 'walk once around the block', 'run 20 minutes at 7am']) {
      expect(saysHowMuch(t), t).toBe(true)
    }
    expect(saysHowMuch('read', 'I have 10 minutes left at lunch')).toBe(true)
  })

  it('does not take a time of day or how often for an amount', () => {
    for (const t of ['', 'run', 'go to the gym', 'run at 7', 'run at 6:30', 'run at 7 pm', 'run 3 times a week', 'call someone']) {
      expect(saysHowMuch(t), t || '(empty)').toBe(false)
    }
    expect(saysHowMuch('run', 'I wake up at 7am')).toBe(false)
  })
})

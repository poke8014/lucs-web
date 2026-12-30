import { describe, expect, it } from 'vitest'
import { affirmation, affirmations, hasIdeal, idealLines, pillarFor, readBack, readToday } from './ideal'
import { setPillars } from './pillars'
import { emptyPlan, newGoal } from './plan'
import type { WheelRating, ZazenPlan } from './types'

const NOW = '2026-12-29T12:00:00.000Z'
const withPillars = (...ratings: WheelRating[]): ZazenPlan => setPillars(emptyPlan('2026-12-29', NOW), ratings, NOW)

describe('affirmation', () => {
  it('says the line as if it is already true', () => {
    const want = 'I’m someone who runs before work.'
    for (const line of ['runs before work', ' Runs before work. ', 'My ideal self runs before work', 'someone who runs before work', "I'm someone who runs before work", 'I’m someone who runs before work.']) {
      expect(affirmation(line), line).toBe(want)
    }
  })

  it('copes with the capital a phone puts first, and leaves names in capitals alone', () => {
    expect(affirmation('Is home by six')).toBe('I’m someone who is home by six.')
    expect(affirmation('In a crisis, stays calm')).toBe('I’m someone who in a crisis, stays calm.')
    expect(affirmation('NYC feels like home')).toBe('I’m someone who NYC feels like home.')
  })

  it('leaves a line that speaks as "I" as it is', () => {
    expect(affirmation('i run every day')).toBe('I run every day.')
    expect(affirmation("I'm calm")).toBe("I'm calm.")
    expect(affirmation('I’ve got time for my kids')).toBe('I’ve got time for my kids.')
  })

  it('keeps an ending that is already there', () => {
    expect(affirmation('laughs a lot!')).toBe('I’m someone who laughs a lot!')
  })
})

describe('affirmations', () => {
  it('makes one card for each line, in the order of the pillars', () => {
    const p = withPillars(
      { area: 'Health', score: 0, ideal: ['sleeps well', ' ', 'runs before work'] },
      { area: 'Fun', score: 0 },
      { area: 'Making things', score: 0, own: true, ideal: ['paints on Sundays'] },
    )
    expect(affirmations(p)).toEqual([
      'I’m someone who sleeps well.',
      'I’m someone who runs before work.',
      'I’m someone who paints on Sundays.',
    ])
  })

  it('adds what an older plan wrote for its goals, once, and only for goals in play', () => {
    const p = withPillars({ area: 'Health', score: 0, ideal: ['sleeps well'] })
    const goals = [
      { ...newGoal('Sleep', NOW), status: 'funded' as const, identity: ['Sleeps well', 'goes to bed on time'] },
      { ...newGoal('Later', NOW), status: 'parked' as const, identity: ['waits'] },
    ]
    expect(affirmations({ ...p, goals })).toEqual(['I’m someone who sleeps well.', 'I’m someone who goes to bed on time.'])
  })

  it('leaves out a pillar whose name was erased', () => {
    const p = withPillars({ area: ' ', score: 0, own: true, ideal: ['paints on Sundays'] })
    expect(affirmations(p)).toEqual([])
    expect(hasIdeal(p)).toBe(false)
  })
})

describe('reading the ideal self back', () => {
  it('fits after "My ideal self" and "Today I", capitals and full stops aside', () => {
    expect(readBack({ ideal: ['Sleeps well.', ' ', 'Is home by six', 'I run every day'] })).toEqual(['sleeps well', 'is home by six', 'I run every day'])
    expect(readToday({ today: ' Sleep six hours' })).toBe('sleep six hours')
    expect(readToday({ today: 'I sleep six hours' })).toBe('sleep six hours')
    expect(readToday({ today: 'invest a little' })).toBe('invest a little')
    expect([readBack(undefined), readToday({})]).toEqual([[], ''])
  })

  it('finds the lines for the pillar a goal belongs to', () => {
    const p = withPillars({ area: 'Making things ', score: 0, own: true, ideal: ['paints on Sundays', ''] })
    expect(idealLines(pillarFor(p, 'Making things'))).toEqual(['paints on Sundays'])
    expect(idealLines(pillarFor(p, 'Health'))).toEqual([])
    expect(idealLines(pillarFor(p, undefined))).toEqual([])
  })
})

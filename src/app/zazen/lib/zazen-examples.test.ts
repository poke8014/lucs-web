import { describe, expect, it } from 'vitest'
import { AREA_EXAMPLES, exampleMs, OWN_AREA_EXAMPLE } from './examples'
import { affirmation, IDEAL_LENGTH } from './ideal'
import { LIFE_AREAS } from './pillars'

describe('exampleMs', () => {
  it('goes around once, rests 30 seconds, then goes around at half the speed', () => {
    const stays = Array.from({ length: 8 }, (_, shown) => exampleMs(shown, 3) / 1000)
    expect(stays).toEqual([5, 5, 30, 10, 10, 10, 10, 10])
  })
})

describe('AREA_EXAMPLES', () => {
  it('has one for every part of life offered from the start', () => {
    expect(Object.keys(AREA_EXAMPLES)).toEqual(LIFE_AREAS.map((a) => a.name))
  })

  it('finishes the sentences it stands in', () => {
    for (const example of [...Object.values(AREA_EXAMPLES), OWN_AREA_EXAMPLE]) {
      const { ideal, today, next } = example!
      // "My ideal self runs ...", "I'm someone who runs ...", "Today I run ..."
      expect(ideal.split(' ')[0], ideal).toMatch(/^[a-z]+s$/)
      expect(affirmation(ideal)).toBe(`I’m someone who ${ideal}.`)
      expect(ideal.length).toBeLessThanOrEqual(IDEAL_LENGTH)
      expect(today.split(' ')[0], today).toMatch(/^[a-z]+[^s\W]$/)
      expect(next, next).toMatch(/^[A-Z]/)
    }
  })
})

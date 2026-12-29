import { describe, expect, it } from 'vitest'
import { AREA_EXAMPLES, exampleMs } from './examples'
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
})

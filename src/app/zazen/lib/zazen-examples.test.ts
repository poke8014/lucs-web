import { describe, expect, it } from 'vitest'
import { exampleMs } from './examples'

describe('exampleMs', () => {
  it('goes around once, rests 30 seconds, then goes around at half the speed', () => {
    const stays = Array.from({ length: 8 }, (_, shown) => exampleMs(shown, 3) / 1000)
    expect(stays).toEqual([5, 5, 30, 10, 10, 10, 10, 10])
  })
})

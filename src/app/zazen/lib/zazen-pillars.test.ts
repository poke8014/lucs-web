import { describe, expect, it } from 'vitest'
import { areaNames, hasPillars, LIFE_AREAS, MAX_PILLARS, NAME_WIDTH, nameLines, setPillars, togglePillar, updatePillar, writeOwn } from './pillars'
import { emptyPlan } from './plan'
import type { WheelRating, ZazenPlan } from './types'

const NOW = '2026-12-29T12:00:00.000Z'
const EMPTY = emptyPlan('2026-12-29', NOW)
const ALL = LIFE_AREAS.map((a) => a.name)

const withPillars = (...ratings: WheelRating[]): ZazenPlan => setPillars(EMPTY, ratings, NOW)
const own = (area: string, score = 0): WheelRating => ({ area, score, own: true })

describe('areaNames', () => {
  it('offers the whole list until someone chooses, then only theirs', () => {
    expect(areaNames(EMPTY)).toEqual(ALL)
    expect(areaNames(withPillars({ area: 'Fun', score: 0 }, own('Making things')))).toEqual(['Fun', 'Making things'])
  })

  it('goes back to the whole list when every pillar is let go or blank', () => {
    expect(areaNames(withPillars())).toEqual(ALL)
    expect(hasPillars(withPillars(own(' ')))).toBe(false)
    expect(areaNames(withPillars(own(' ')))).toEqual(ALL)
  })

  it('names a part once, even if someone types a listed one again', () => {
    expect(areaNames(withPillars({ area: 'Home', score: 3 }, own('Home ')))).toEqual(['Home'])
  })
})

describe('nameLines', () => {
  it('keeps names short enough to stand beside the circle', () => {
    expect(nameLines('Fun')).toEqual(['Fun'])
    expect(nameLines('Family and friends')).toEqual(['Family and', 'friends'])
    expect(nameLines(' Making things with my hands')).toEqual(['Making', 'things with', 'my hands'])
    for (const name of ALL) for (const line of nameLines(name)) expect(line.length, name).toBeLessThanOrEqual(NAME_WIDTH)
  })

  it('marks a name that goes on, and never breaks a word', () => {
    expect(nameLines('Looking after my parents and their house')).toEqual(['Looking', 'after my', 'parents and…'])
    expect(nameLines('Entrepreneurship')).toEqual(['Entrepreneurship'])
  })
})

describe('setPillars', () => {
  it('keeps the date of the first choice, and later snapshots of an older plan', () => {
    const later = { takenAt: '2026-06-30T12:00:00.000Z', ratings: [{ area: 'Fun', score: 5 }] }
    const p = { ...EMPTY, wheel: [{ takenAt: NOW, ratings: [] }, later] }
    const next = setPillars(p, [{ area: 'Home', score: 0 }], '2027-01-02T12:00:00.000Z')
    expect(next.wheel).toEqual([{ takenAt: NOW, ratings: [{ area: 'Home', score: 0 }] }, later])
  })
})

describe('updatePillar', () => {
  it('changes one pillar and leaves the others alone', () => {
    const p = withPillars({ area: 'Fun', score: 3, today: 'own a guitar' }, own('Making things'))
    const next = updatePillar(p, 0, { ideal: ['plays in a band'] }, NOW)
    expect(next.wheel[0].ratings).toEqual([
      { area: 'Fun', score: 3, today: 'own a guitar', ideal: ['plays in a band'] },
      own('Making things'),
    ])
  })
})

describe('togglePillar', () => {
  it('keeps the order of the read, with the person’s own last', () => {
    const picked = ['Home', 'Health', 'Fun'].reduce<WheelRating[]>((r, a) => togglePillar(r, a), [own('Making things')])
    expect(picked.map((r) => r.area)).toEqual(['Health', 'Fun', 'Home', 'Making things'])
    expect(togglePillar(picked, 'Fun').map((r) => r.area)).toEqual(['Health', 'Home', 'Making things'])
  })

  it('gives back everything written about one that was let go', () => {
    const fun = { area: 'Fun', score: 6, ideal: ['plays in a band'], today: 'own a guitar' }
    expect(togglePillar([], 'Fun', fun)).toEqual([fun])
  })

  it('stops at five, the person’s own included', () => {
    const full = [...ALL.slice(1, 5).map((area) => ({ area, score: 0 })), own('Making things')]
    expect(full).toHaveLength(MAX_PILLARS)
    expect(MAX_PILLARS).toBe(5)
    expect(togglePillar(full, ALL[0])).toBe(full)
  })

  it('leaves an older plan with more than five alone, until some are let go', () => {
    const eight = ALL.slice(0, 8).map((area) => ({ area, score: 4 }))
    expect(togglePillar(eight, ALL[9])).toBe(eight)
    expect(togglePillar(eight, ALL[0])).toHaveLength(7)
  })
})

describe('writeOwn', () => {
  it('keeps a word apart from the list while it is typed', () => {
    let r: WheelRating[] = [{ area: 'Home', score: 4 }]
    for (const typed of ['Hom', 'Home', 'Homework']) r = writeOwn(r, [typed])
    expect(r).toEqual([{ area: 'Home', score: 4 }, own('Homework')])
    expect(togglePillar(writeOwn(r, ['Home']), 'Home')).toEqual([own('Home')])
  })

  it('keeps what was written about one that is reworded', () => {
    const music = { ...own('Music', 7), ideal: ['plays every day'], today: 'hum in the car' }
    expect(writeOwn([music], ['Making music'])).toEqual([{ ...music, area: 'Making music' }])
  })

  it('keeps scores when one is reworded or another is removed', () => {
    const r = [own('Music', 7), own('Garden', 3)]
    expect(writeOwn(r, ['Music', 'My garden'])).toEqual([own('Music', 7), own('My garden', 3)])
    expect(writeOwn(r, ['Garden'])).toEqual([own('Garden', 3)])
  })

  it('takes over an area that an older plan renamed', () => {
    expect(writeOwn([{ area: 'Studio', score: 5 }], ['Studio time'])).toEqual([own('Studio time', 5)])
  })
})

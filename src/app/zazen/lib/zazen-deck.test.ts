import { describe, expect, it } from 'vitest'
import { buildDeck, goalCards, goalsToStamp } from './deck'
import { setPillars } from './pillars'
import { cardNumber, emptyPlan, newGoal, newHabit, replaceHabit, resizeHabit } from './plan'
import type { Habit, ZazenPlan } from './types'

const NOW = '2027-01-06T12:00:00.000Z'

function plan(habit: Partial<Habit> = {}): ZazenPlan {
  const h: Habit = { ...newHabit('Run'), id: 'h', perWeek: 3, minimumVersion: 'Walk 10 minutes', ...habit }
  const g = {
    ...newGoal('Half marathon', NOW),
    id: 'g',
    status: 'funded' as const,
    rank: 0,
    why: ['Feel capable', ''],
    feeling: 'Proud',
    endResult: 'I finished in October.',
    target: { text: 'Run 10k', amount: 10, unit: 'km', due: '2027-04-01' },
    habits: [h],
  }
  return { ...emptyPlan('2026-12-23', NOW), goals: [g] }
}

describe('changing a habit', () => {
  it('replaces a habit, retiring the old one and keeping the trail', () => {
    const p = replaceHabit(plan({ focusMonth: '2027-01' }), 'g', 'h', 'Cycle 30 minutes', NOW)
    const [old, fresh] = p.goals[0].habits
    expect(old.retiredAt).toBe(NOW)
    expect(old.focusMonth).toBeUndefined()
    expect(fresh.action).toBe('Cycle 30 minutes')
    expect(fresh.focusMonth).toBe('2027-01')
    expect(fresh.history[0]).toMatchObject({ kind: 'replace', to: 'Cycle 30 minutes' })
  })
})

describe('cardNumber', () => {
  it('goes up by one with every redesign, whichever habit it was', () => {
    let p = plan()
    expect(cardNumber(p.goals[0])).toBe(1)
    p = resizeHabit(p, 'g', 'h', { perWeek: 2 }, 'shrink', NOW, 'scared')
    expect(cardNumber(p.goals[0])).toBe(2)
    p = replaceHabit(p, 'g', 'h', 'Cycle 30 minutes', NOW)
    expect(cardNumber(p.goals[0])).toBe(3)
  })

  it('does not count a check-in from an older plan that changed nothing', () => {
    const kept = { at: NOW, kind: 'keep' as const, from: 'Run', to: 'Run' }
    expect(cardNumber(plan({ history: [kept] }).goals[0])).toBe(1)
  })
})

describe('deck', () => {
  const second = { ...plan().goals[0], id: 'g2', title: 'Save $5,000', rank: 1 }
  const ids = (p: ZazenPlan) => buildDeck(p).map((c) => c.id)

  it('has the goal on top, then its weekly step, and the first goal before the others', () => {
    const one = plan()
    expect(ids(one)).toEqual(['g', 'g-h'])
    expect(ids({ ...one, goals: [second, ...one.goals] })).toEqual(['g', 'g-h', 'g2', 'g2-h'])
  })

  it('leaves out a goal without a plan', () => {
    const one = plan()
    expect(ids({ ...one, goals: [...one.goals, { ...second, habits: [] }] })).toEqual(['g', 'g-h'])
  })

  it('makes a card for each answer that has two sides', () => {
    const [goal] = plan().goals
    const cards = goalCards({
      ...goal,
      habits: [...goal.habits, { ...newHabit('Stretch'), id: 'h2' }],
      premortem: [
        { id: 'a', failure: 'It rains', ifThen: 'Run indoors' },
        { id: 'b', failure: 'No way back yet' },
      ],
      stampSteps: ['', 'Run 5 km'],
    })
    expect(cards.map((c) => c.kind)).toEqual(['goal', 'step', 'step', 'slip', 'stamps'])
  })

  it('has a stamp card once a milestone is named', () => {
    const one = plan()
    const named = { ...one.goals[0], stampSteps: ['', 'Run 5 km'] }
    expect(ids({ ...one, goals: [named] })).toEqual(['g', 'g-h', 'g-stamps'])
    expect(ids({ ...one, goals: [{ ...named, stampSteps: ['', ' '] }] })).toEqual(['g', 'g-h'])
    expect(goalsToStamp({ ...one, goals: [named, second, { ...second, id: 'g3', habits: [] }] }).map((g) => g.id)).toEqual(['g2'])
  })

  it('puts the ideal self and hard moments behind the goals', () => {
    const p = setPillars(
      { ...plan(), deck: { values: [], proof: [], moments: ['quit'], ownMoments: [{ thought: 'I am too old', answer: '' }] } },
      [{ area: 'Money', score: 2, ideal: ['has six months of rent saved', ' '] }],
      NOW,
    )
    const [, , ideal, quit, own, ...rest] = buildDeck(p)
    expect(ideal).toEqual({ id: 'ideal-0', kind: 'ideal', text: 'I’m someone who has six months of rent saved.' })
    expect(quit).toMatchObject({ id: 'moment-quit', kind: 'moment', thought: 'I want to quit.' })
    expect(own).toMatchObject({ id: 'moment-own-0', kind: 'moment', thought: 'I am too old' })
    expect(rest).toEqual([])
  })

  it('makes a card of the "I\'m someone who" lines an older plan wrote for a goal', () => {
    const one = plan()
    const goals = [{ ...one.goals[0], identity: ['runs in the rain', ' '] }]
    expect(buildDeck({ ...one, goals }).slice(2)).toEqual([
      { id: 'ideal-0', kind: 'ideal', text: 'I’m someone who runs in the rain.' },
    ])
  })

  it('keeps what older plans wrote about the person, after everything else', () => {
    const p: ZazenPlan = { ...plan(), deck: { mission: ' ', values: ['Health first', ''], proof: ['Learned to swim'] } }
    expect(buildDeck(p).slice(2)).toEqual([
      { id: 'values', kind: 'about', head: 'What I stand for', lines: ['Health first'] },
      { id: 'proof', kind: 'about', head: 'I have done hard things', lines: ['Learned to swim'] },
    ])
  })
})

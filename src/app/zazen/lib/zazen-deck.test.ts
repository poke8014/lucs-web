import { describe, expect, it } from 'vitest'
import { buildDeck, goalCards, goalsToStamp } from './deck'
import { setPillars } from './pillars'
import { emptyPlan, newGoal, newHabit, replaceHabit } from './plan'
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

describe('deck', () => {
  const second = { ...plan().goals[0], id: 'g2', title: 'Save $5,000', rank: 1 }
  const ids = (p: ZazenPlan) => buildDeck(p).map((c) => c.id)

  it('has a goal and its weekly step for each goal with a plan, the first goal on top', () => {
    const one = plan()
    expect(ids(one)).toEqual(['g', 'g-h'])
    expect(ids({ ...one, goals: [second, ...one.goals] })).toEqual(['g', 'g-h', 'g2', 'g2-h'])
    expect(ids({ ...one, goals: [...one.goals, { ...second, habits: [] }] })).toEqual(['g', 'g-h'])
  })

  it('leaves the rough day and the way back on the page with every answer', () => {
    const [goal] = plan().goals
    const cards = goalCards({ ...goal, premortem: [{ id: 'a', failure: 'It rains', ifThen: 'Run indoors' }] })
    expect(cards).toEqual([
      { id: 'g', kind: 'goal', goal: 'Half marathon', why: 'Feel capable' },
      { id: 'g-h', kind: 'step', often: '3 times a week', action: 'Run', when: undefined },
    ])
  })

  it('has a stamp card once a milestone is named', () => {
    const one = plan()
    const named = { ...one.goals[0], stampSteps: ['', 'Run 5 km'] }
    expect(ids({ ...one, goals: [named] })).toEqual(['g', 'g-h', 'g-stamps'])
    expect(ids({ ...one, goals: [{ ...named, stampSteps: ['', ' '] }] })).toEqual(['g', 'g-h'])
    expect(goalsToStamp({ ...one, goals: [named, second, { ...second, id: 'g3', habits: [] }] }).map((g) => g.id)).toEqual(['g2'])
  })

  it('has one card for each line about the ideal self, behind the goals', () => {
    const p = setPillars(
      plan(),
      [
        { area: 'Health', score: 0, ideal: ['sleeps well', 'runs before work'] },
        { area: 'Money', score: 2, ideal: ['has six months of rent saved', ' '] },
      ],
      NOW,
    )
    expect(buildDeck(p).slice(2)).toEqual([
      { id: 'ideal-0', kind: 'ideal', text: 'I’m someone who sleeps well.' },
      { id: 'ideal-1', kind: 'ideal', text: 'I’m someone who runs before work.' },
      { id: 'ideal-2', kind: 'ideal', text: 'I’m someone who has six months of rent saved.' },
    ])
  })

  it('has no cards for the hard moments an older plan picked', () => {
    const p: ZazenPlan = { ...plan(), deck: { values: [], proof: [], moments: ['quit'], ownMoments: [{ thought: 'I am too old', answer: '' }] } }
    expect(ids(p)).toEqual(['g', 'g-h'])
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

import { describe, expect, it } from 'vitest'
import {
  emptyPlan,
  focusHabit,
  focusMonthFor,
  newHabit,
  resizeHabit,
  setFocusHabit,
  fundedGoals,
  MAX_FUNDED,
  mergeGoal,
  moveFunded,
  newGoal,
  parkUnfunded,
  removeGoal,
  setFirstTime,
  newTarget,
  updateGoal,
  setFunded,
  toggleHelps,
  unmergeGoal,
} from './plan'
import { frontierStep, walkthroughDone, WALKTHROUGH_STEPS } from './flow'
import { exportPlanJson, importPlanJson, parseStoredPlan } from './storage'
import type { StepId, ZazenPlan } from './types'

const NOW = '2026-12-23T12:00:00.000Z'
const fallback = () => emptyPlan('2026-12-23', NOW)

function withGoals(...titles: string[]): ZazenPlan {
  const p = fallback()
  return { ...p, goals: titles.map((t) => ({ ...newGoal(t, NOW), id: t })) }
}

describe('stored plan', () => {
  it('round-trips through JSON', () => {
    const p = withGoals('Run', 'Save')
    expect(parseStoredPlan(JSON.stringify(p), fallback())).toEqual(p)
  })

  it('rejects malformed JSON and unknown versions', () => {
    expect(parseStoredPlan('{not json', fallback())).toBeNull()
    expect(parseStoredPlan(JSON.stringify({ ...fallback(), version: 2 }), fallback())).toBeNull()
    expect(parseStoredPlan(JSON.stringify({ version: 1 }), fallback())).toBeNull()
  })

  it('fills in missing fields and drops records it cannot read', () => {
    const raw = {
      ...fallback(),
      steps: { goals: 'done', wheel: 'bogus' },
      goals: [
        { id: 'a', title: 'Run', habits: [{ id: 'h', action: 'Jog', perWeek: 12 }] },
        { title: 'no id' },
      ],
      deck: { values: ['Health', 3] },
    }
    const p = parseStoredPlan(JSON.stringify(raw), fallback())!
    expect(p.steps.goals).toBe('done')
    expect(p.steps.wheel).toBe('todo')
    expect(p.goals).toHaveLength(1)
    expect(p.goals[0].helps).toEqual([])
    expect(p.goals[0].status).toBe('candidate')
    expect(p.goals[0].habits[0].perWeek).toBe(7)
    expect(p.goals[0].habits[0].history).toEqual([])
    expect(p.deck).toEqual({ values: ['Health'], proof: [], mission: undefined })
  })
})

describe('the stamp card and the group questions', () => {
  it('survive a reload, with blank spots in place and nonsense dropped', () => {
    const p = withGoals('Run')
    const saved = { ...p, goals: [{ ...p.goals[0], stampSteps: ['a', '', 'b'], stampCount: 5, groupAsked: ['why', 3] }] }
    const goal = parseStoredPlan(JSON.stringify(saved), fallback())!.goals[0]
    expect(goal).toMatchObject({ stampSteps: ['a', '', 'b'], stampCount: 5, groupAsked: ['why'] })
    const odd = { ...p, goals: [{ ...p.goals[0], stampCount: 7 }] }
    expect(parseStoredPlan(JSON.stringify(odd), fallback())!.goals[0].stampCount).toBeUndefined()
  })
})

describe('look back answers', () => {
  it('survive a reload and a backup', () => {
    const p: ZazenPlan = { ...withGoals('Run'), lookBack: { proud: 'Moved cities', movie: 'Boxes' } }
    expect(parseStoredPlan(JSON.stringify(p), fallback())).toEqual(p)
    expect(importPlanJson(exportPlanJson(p, NOW), fallback())).toEqual({ ok: true, plan: p })
  })

  it('are optional, and unreadable ones are dropped', () => {
    expect(parseStoredPlan(JSON.stringify(fallback()), fallback())!.lookBack).toBeUndefined()
    const raw = { ...fallback(), lookBack: { proud: 3, hard: 'The move' } }
    expect(parseStoredPlan(JSON.stringify(raw), fallback())!.lookBack).toEqual({ hard: 'The move' })
  })
})

describe('look ahead answers', () => {
  it('survive a reload and a backup', () => {
    const lookAhead = { proud: 'Run', areas: [{ area: 'Fun', wish: 'Dance' }], sayNo: 'Sundays', movie: 'Slow' }
    const p: ZazenPlan = { ...withGoals('Run'), lookAhead }
    expect(parseStoredPlan(JSON.stringify(p), fallback())).toEqual(p)
    expect(importPlanJson(exportPlanJson(p, NOW), fallback())).toEqual({ ok: true, plan: p })
  })

  it('are optional, and unreadable ones are dropped', () => {
    expect(parseStoredPlan(JSON.stringify(fallback()), fallback())!.lookAhead).toBeUndefined()
    const raw = { ...fallback(), lookAhead: { proud: 3, obstacle: 'Work', areas: ['Fun', { area: 'Home' }, { wish: 'x' }] } }
    expect(parseStoredPlan(JSON.stringify(raw), fallback())!.lookAhead).toEqual({
      obstacle: 'Work',
      areas: [{ area: 'Home', wish: '' }],
    })
  })
})

describe('the ideal self, today and hard moments', () => {
  it('survive a reload and a backup', () => {
    const p: ZazenPlan = {
      ...withGoals('Run'),
      wheel: [
        {
          takenAt: NOW,
          ratings: [{ area: 'Money', score: 2, ideal: ['has six months of rent saved'], today: 'have two weeks of it' }],
        },
      ],
      deck: { values: [], proof: [], moments: ['scared'], ownMoments: [{ thought: 'I always quit', answer: 'Start on Monday' }] },
    }
    expect(parseStoredPlan(JSON.stringify(p), fallback())).toEqual(p)
    expect(importPlanJson(exportPlanJson(p, NOW), fallback())).toEqual({ ok: true, plan: p })
  })

  it('drop what cannot be read, and leave an older plan as it was', () => {
    const old = { ...fallback(), wheel: [{ takenAt: NOW, ratings: [{ area: 'Fun', score: 6 }] }] }
    expect(parseStoredPlan(JSON.stringify(old), fallback())).toEqual(old)
    const raw = {
      ...fallback(),
      wheel: [{ takenAt: NOW, ratings: ['Fun', { score: 3 }, { area: 'Home', ideal: ['has a garden', 4], today: 7 }] }, 'x'],
      deck: { moments: ['quit', 2], ownMoments: ['x', { answer: 'y' }, { thought: 'Too late' }] },
    }
    const p = parseStoredPlan(JSON.stringify(raw), fallback())!
    expect(p.wheel).toEqual([{ takenAt: NOW, ratings: [{ area: 'Home', score: 0, ideal: ['has a garden'] }] }])
    expect(p.deck).toEqual({ values: [], proof: [], moments: ['quit'], ownMoments: [{ thought: 'Too late', answer: '' }] })
  })
})

describe('backup file', () => {
  it('imports what it exports', () => {
    const p = withGoals('Run')
    const result = importPlanJson(exportPlanJson(p, NOW), fallback())
    expect(result).toEqual({ ok: true, plan: p })
  })

  it('refuses files that are not a Zazen backup it can read', () => {
    expect(importPlanJson('nope', fallback())).toEqual({ ok: false, error: 'not_json' })
    expect(importPlanJson('{"app":"other"}', fallback())).toEqual({ ok: false, error: 'not_zazen' })
    expect(
      importPlanJson(JSON.stringify({ app: 'zazen', exportVersion: 9, plan: fallback() }), fallback()),
    ).toEqual({ ok: false, error: 'newer_version' })
    expect(
      importPlanJson(JSON.stringify({ app: 'zazen', exportVersion: 1, plan: {} }), fallback()),
    ).toEqual({ ok: false, error: 'bad_plan' })
  })
})

describe('plan edits', () => {
  it(`funds at most ${MAX_FUNDED} goals, in the order chosen`, () => {
    let p = withGoals('a', 'b', 'c', 'd', 'e', 'f')
    for (const id of ['c', 'a', 'b', 'd', 'e', 'f']) p = setFunded(p, id, true)
    expect(fundedGoals(p).map((g) => g.id)).toEqual(['c', 'a', 'b', 'd', 'e'])
    p = setFunded(p, 'a', false)
    expect(fundedGoals(p).map((g) => [g.id, g.rank])).toEqual([
      ['c', 0],
      ['b', 1],
      ['d', 2],
      ['e', 3],
    ])
  })

  it('reorders funded goals', () => {
    let p = withGoals('a', 'b', 'c')
    for (const id of ['a', 'b', 'c']) p = setFunded(p, id, true)
    p = moveFunded(p, 'c', -1)
    expect(fundedGoals(p).map((g) => g.id)).toEqual(['a', 'c', 'b'])
    expect(moveFunded(p, 'a', -1)).toBe(p)
  })

  it('parks every unfunded candidate', () => {
    let p = setFunded(withGoals('a', 'b'), 'a', true)
    p = parkUnfunded(p)
    expect(p.goals.map((g) => g.status)).toEqual(['funded', 'parked'])
  })

  it('removing a goal cleans up edges and merges that point at it', () => {
    let p = toggleHelps(withGoals('a', 'b', 'c'), 'a', 'b')
    p = mergeGoal(p, 'c', 'b')
    p = removeGoal(p, 'b')
    expect(p.goals.map((g) => [g.id, g.helps, g.status])).toEqual([
      ['a', [], 'candidate'],
      ['c', [], 'candidate'],
    ])
  })

  it('merging moves synergy edges to the surviving goal and can be undone', () => {
    let p = toggleHelps(withGoals('a', 'b', 'c'), 'a', 'c')
    p = mergeGoal(p, 'a', 'b')
    expect(p.goals.find((g) => g.id === 'b')!.helps).toEqual(['c'])
    expect(p.goals.find((g) => g.id === 'a')!.status).toBe('merged')
    p = unmergeGoal(p, 'a')
    expect(p.goals.find((g) => g.id === 'a')!.status).toBe('candidate')
  })
})

describe('habit changes', () => {
  function savingsPlan(): ZazenPlan {
    const habit = { ...newHabit('Transfer'), id: 'h', amount: 125, unit: '€', perWeek: 1, confidence: 40, minimumVersion: 'Transfer 20 €' }
    const goal = {
      ...newGoal('Emergency fund', NOW),
      id: 'g',
      status: 'funded' as const,
      rank: 0,
      target: { text: 'Save toward the fund', amount: 1500, unit: '€', due: '2027-03-31' },
      habits: [habit],
    }
    return { ...fallback(), goals: [goal] }
  }

  it('shrinks a habit, logs it, clears the rating and rescales the target', () => {
    const p = resizeHabit(savingsPlan(), 'g', 'h', { amount: 75 }, 'shrink', NOW, 'too_big')
    const g = p.goals[0]
    expect(g.habits[0].amount).toBe(75)
    expect(g.habits[0].confidence).toBeUndefined()
    expect(g.habits[0].history).toEqual([
      {
        at: NOW,
        kind: 'shrink',
        from: 'Transfer, 125 € each time, once a week',
        to: 'Transfer, 75 € each time, once a week',
        reason: 'too_big',
      },
    ])
    expect(g.target?.amount).toBe(900)
  })

  it('leaves the target alone when the minimum version becomes the plan', () => {
    const p = resizeHabit(
      savingsPlan(),
      'g',
      'h',
      { action: 'Transfer 20 €', amount: undefined, unit: undefined },
      'shrink',
      NOW,
    )
    expect(p.goals[0].target?.amount).toBe(1500)
    expect(p.goals[0].habits[0].action).toBe('Transfer 20 €')
  })

  it('keeps one focus habit per month', () => {
    let p = savingsPlan()
    const second = { ...newHabit('Cook at home'), id: 'h2' }
    p = { ...p, goals: [{ ...p.goals[0], habits: [...p.goals[0].habits, second] }] }
    const month = focusMonthFor(p, '2026-12-23')
    expect(month).toBe('2026-12')
    p = setFocusHabit(p, 'h', month)
    p = setFocusHabit(p, 'h2', month)
    expect(focusHabit(p, month)?.habit.id).toBe('h2')
    expect(p.goals[0].habits[0].focusMonth).toBeUndefined()
    expect(focusMonthFor(p, '2027-02-10')).toBe('2027-02')
  })
})

describe('the first time', () => {
  const planned = () => {
    const p = withGoals('a')
    return updateGoal(p, 'a', { target: { ...newTarget(p.goals[0], '2026-12-28'), text: 'Save $1,500' } })
  }

  it('starts the 13 weeks, so the target date moves with it', () => {
    expect(planned().goals[0].target?.due).toBe('2027-03-29')
    expect(setFirstTime(planned(), 'a', { date: '2027-01-04' }).goals[0].target?.due).toBe('2027-04-05')
  })

  it('leaves a date someone picked alone', () => {
    const p = planned()
    const target = { ...p.goals[0].target!, due: '2027-06-01', dueAuto: false }
    expect(setFirstTime(updateGoal(p, 'a', { target }), 'a', { date: '2027-01-04' }).goals[0].target?.due).toBe('2027-06-01')
  })

  it('survives a reload, and drops what it cannot read', () => {
    const load = (firstTime: unknown) =>
      parseStoredPlan(JSON.stringify({ ...planned(), goals: [{ ...planned().goals[0], firstTime }] }), fallback())!.goals[0].firstTime
    expect(load({ date: '2027-01-04', time: '07:00' })).toEqual({ date: '2027-01-04' })
    expect(load({ date: '2027-01-04' })).toEqual({ date: '2027-01-04' })
    expect(load({ date: 'soon' })).toBeUndefined()
  })
})

describe('plans saved before the walkthrough ended on one card', () => {
  const old = (done: string[]) => {
    const base = emptyPlan('2026-12-28', NOW)
    const steps = Object.fromEntries(
      ['first_goal', 'why', 'target', 'habits', 'worst_day', 'identity', 'premortem', 'stamps', 'cards'].map((id) => [
        id,
        done.includes(id) ? 'done' : 'todo',
      ]),
    )
    return parseStoredPlan(JSON.stringify({ ...base, steps }), base)!
  }

  it('keeps a finished plan finished', () => {
    expect(walkthroughDone(old(['first_goal', 'why', 'target', 'habits', 'worst_day', 'identity', 'premortem']))).toBe(true)
  })

  it('carries someone midway on to the new ending, without asking who is planning', () => {
    const p = old(['first_goal', 'why'])
    expect([p.steps.company, p.steps.first_time, p.steps.card]).toEqual(['skipped', 'todo', 'todo'])
    expect(old([]).steps.company).toBe('todo')
  })
})

describe('plans saved before the page with every answer', () => {
  /** What a plan from the day before holds: every step but the new ones. */
  const old = (done: StepId[]) => {
    const { steps, ...base } = withGoals('Run')
    const before = Object.fromEntries(
      Object.keys(steps)
        .filter((id) => id !== 'review' && id !== 'deck')
        .map((id) => [id, (done as string[]).includes(id) ? 'done' : 'todo']),
    )
    return parseStoredPlan(JSON.stringify({ ...base, steps: before }), fallback())!
  }
  const questions = WALKTHROUGH_STEPS.filter((id) => id !== 'review' && id !== 'card')

  it('does not send a finished plan back for it', () => {
    const p = old([...questions, 'card'])
    expect(p.steps.review).toBe('skipped')
    expect(walkthroughDone(p)).toBe(true)
  })

  it('shows it to someone who had not reached the card yet', () => {
    const p = setFunded(updateGoal(old(questions), 'Run', { why: ['x'], target: { text: 'x', due: '2027-04-01' }, habits: [newHabit('x')] }), 'Run', true)
    expect(p.steps.review).toBe('todo')
    expect(frontierStep(p)).toBe('review')
  })

  it('still explains the deck once', () => {
    expect(old([...questions, 'card']).steps.deck).toBe('todo')
  })
})

describe('plans saved before the opening question and the stamp card', () => {
  const old = (steps: Record<string, string>) => {
    const base = emptyPlan('2026-12-24', '2026-12-24T12:00:00.000Z')
    return parseStoredPlan(JSON.stringify({ ...base, steps }), base)!
  }

  it('does not send a finished plan back through the walkthrough', () => {
    const steps = old({ wheel: 'done', goals: 'done', premortem: 'done' }).steps
    expect([steps.first_goal, steps.stamps, steps.cards]).toEqual(['skipped', 'skipped', 'skipped'])
  })

  it('still offers the stamp card to someone who was midway', () => {
    const steps = old({ wheel: 'done', goals: 'done' }).steps
    expect([steps.first_goal, steps.stamps, steps.cards]).toEqual(['skipped', 'todo', 'todo'])
  })
})

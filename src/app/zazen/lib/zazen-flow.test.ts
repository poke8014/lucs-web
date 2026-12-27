import { describe, expect, it } from 'vitest'
import {
  frontierStep,
  isGoalSetUp,
  PAPER_STEPS,
  paperReadyGoals,
  reachableStep,
  settleStep,
  stepBlocker,
  walkthroughDone,
  WALKTHROUGH_STEPS,
} from './flow'
import { emptyPlan, newGoal, newHabit, setFunded, updateGoal } from './plan'
import type { StepId, ZazenPlan } from './types'

const NOW = '2026-12-24T12:00:00.000Z'

function withGoals(...ids: string[]): ZazenPlan {
  return {
    ...emptyPlan('2026-12-24', NOW),
    goals: ids.map((id) => ({ ...newGoal(id, NOW), id })),
  }
}

function settle(plan: ZazenPlan, ...ids: StepId[]): ZazenPlan {
  return ids.reduce((p, id) => settleStep(p, id), plan)
}

const SET_UP = {
  why: ['because'],
  target: { text: 'Run 10k', due: '2027-04-01' },
  habits: [{ ...newHabit('Run'), id: 'h' }],
}

describe('walkthrough order', () => {
  it('starts at the first step and never opens one that is still ahead', () => {
    const p = withGoals()
    expect(frontierStep(p)).toBe('first_goal')
    expect(reachableStep(p, null)).toBe('first_goal')
    expect(reachableStep(p, 'premortem')).toBe('first_goal')
  })

  it('lets a person go back to a finished step', () => {
    const p = settle(withGoals('a'), 'first_goal')
    expect(reachableStep(p, 'first_goal')).toBe('first_goal')
    expect(reachableStep(p, 'difficulty')).toBe('difficulty')
    expect(reachableStep(p, 'why')).toBe('difficulty')
  })

  it('takes one goal straight through, with nothing about the rest of life or other goals', () => {
    for (const id of ['wheel', 'goals', 'synergy', 'prioritize'] as const) {
      expect(WALKTHROUGH_STEPS).not.toContain(id)
      expect(reachableStep(settle(withGoals('a'), 'first_goal'), id)).toBe('difficulty')
    }
  })

  it('returns to a finished step whose answer was removed', () => {
    expect(frontierStep(settle(withGoals(), 'first_goal'))).toBe('first_goal')
    const p = settle(withGoals('a'), 'first_goal', 'difficulty')
    expect(frontierStep(updateGoal(p, 'a', { title: '' }))).toBe('difficulty')
  })

  it('carries on with a plan saved partway through the older, longer walkthrough', () => {
    const p = settleStep(settle(withGoals('a', 'b'), 'first_goal', 'wheel', 'goals'), 'difficulty')
    expect(frontierStep(p)).toBe('why')
    expect(p.goals.map((g) => g.status)).toEqual(['funded', 'candidate'])
  })

  it('asks the new top goal for its why when the ranking changed', () => {
    let p = settle(setFunded(withGoals('a', 'b'), 'a', true), ...WALKTHROUGH_STEPS.slice(0, WALKTHROUGH_STEPS.indexOf('target')))
    p = updateGoal(p, 'a', { why: ['because'] })
    expect(frontierStep(p)).toBe('target')
    p = setFunded(setFunded(p, 'a', false), 'b', true)
    expect(frontierStep(p)).toBe('why')
  })

  it('stays finished when goals are added later', () => {
    const p = settle(withGoals('a'), ...WALKTHROUGH_STEPS)
    expect(walkthroughDone(p)).toBe(true)
    expect(walkthroughDone({ ...p, goals: [...p.goals, newGoal('b', NOW)] })).toBe(true)
  })
})

describe('walkthroughDone', () => {
  it('needs every step, even after a goal is funded', () => {
    const p = settle(withGoals('a'), ...WALKTHROUGH_STEPS.slice(0, -1))
    expect(walkthroughDone(p)).toBe(false)
    expect(walkthroughDone(settleStep(p, 'premortem'))).toBe(true)
  })

  it('ends with the plan: paper cards and sharing are a separate run', () => {
    for (const id of PAPER_STEPS) expect(WALKTHROUGH_STEPS).not.toContain(id)
    const p = settle(withGoals('a'), ...WALKTHROUGH_STEPS)
    expect(walkthroughDone(p)).toBe(true)
    expect(p.steps).toMatchObject({ stamps: 'todo', cards: 'todo' })
  })

  it('accepts older plans that are already in use', () => {
    const p = withGoals('a')
    expect(walkthroughDone({ ...p, ticks: [{ habitId: 'h', date: '2026-12-24', kind: 'full' }] })).toBe(true)
  })
})

describe('stepBlocker', () => {
  it('asks only for what a plan cannot do without', () => {
    const p = withGoals('a')
    const bare = p.goals[0]
    const full = { ...bare, ...SET_UP }
    for (const id of ['why', 'target', 'habits'] as const) {
      expect(stepBlocker(p, id, bare)).not.toBeNull()
      expect(stepBlocker(p, id, full)).toBeNull()
    }
    for (const id of ['wheel', 'synergy', 'identity', 'worst_day', 'premortem', 'stamps', 'cards'] as const) {
      expect(stepBlocker(p, id, bare)).toBeNull()
    }
    expect(stepBlocker(withGoals(), 'first_goal')).not.toBeNull()
    expect(stepBlocker(withGoals(), 'goals')).not.toBeNull()
    expect(stepBlocker(withGoals(), 'difficulty')).not.toBeNull()
    expect(stepBlocker(p, 'difficulty')).toBeNull()
    expect(stepBlocker(p, 'prioritize')).not.toBeNull()
    expect(stepBlocker(setFunded(p, 'a', true), 'prioritize')).toBeNull()
  })

  it('ignores blank answers', () => {
    const goal = { ...newGoal('a', NOW), ...SET_UP, why: ['  '], habits: [newHabit(' ')] }
    expect(stepBlocker(withGoals(), 'why', goal)).not.toBeNull()
    expect(stepBlocker(withGoals(), 'habits', goal)).not.toBeNull()
  })
})

describe('settleStep', () => {
  it('funds the walkthrough goal without asking', () => {
    const p = settleStep(withGoals('a'), 'first_goal')
    expect(p.goals[0]).toMatchObject({ status: 'funded', rank: 0 })
  })

  it('leaves funding alone once the walkthrough is done', () => {
    const done = settle(withGoals('a'), ...WALKTHROUGH_STEPS)
    const p = settleStep(setFunded(done, 'a', false), 'goals')
    expect(p.goals[0].status).toBe('candidate')
  })

  it('parks unfunded goals when prioritize is finished', () => {
    const p = settleStep(setFunded(withGoals('a', 'b'), 'a', true), 'prioritize')
    expect(p.goals.map((g) => g.status)).toEqual(['funded', 'parked'])
  })
})

describe('paperReadyGoals', () => {
  it('offers only funded goals that have a plan', () => {
    let p = setFunded(setFunded(withGoals('a', 'b', 'c'), 'a', true), 'b', true)
    p = updateGoal(updateGoal(p, 'a', SET_UP), 'c', SET_UP)
    expect(paperReadyGoals(p).map((g) => g.id)).toEqual(['a'])
  })
})

describe('isGoalSetUp', () => {
  it('needs a target and a live habit', () => {
    const goal = { ...newGoal('a', NOW), ...SET_UP }
    expect(isGoalSetUp(goal)).toBe(true)
    expect(isGoalSetUp({ ...goal, target: undefined })).toBe(false)
    expect(isGoalSetUp({ ...goal, habits: [{ ...goal.habits[0], retiredAt: NOW }] })).toBe(false)
  })
})

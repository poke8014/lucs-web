import { describe, expect, it } from 'vitest'
import {
  frontierStep,
  isGoalSetUp,
  reachableStep,
  settleStep,
  stepBlocker,
  walkthroughDone,
  walkthroughSteps,
} from './flow'
import { emptyPlan, newGoal, newHabit, setFunded, STEP_IDS, updateGoal } from './plan'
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
    const p = settle(withGoals('a', 'b'), 'first_goal', 'wheel', 'goals')
    expect(reachableStep(p, 'wheel')).toBe('wheel')
    expect(reachableStep(p, 'difficulty')).toBe('difficulty')
    expect(reachableStep(p, 'synergy')).toBe('difficulty')
  })

  it('returns to a finished step whose answer was removed', () => {
    const p = settle(withGoals(), 'first_goal', 'wheel', 'goals')
    expect(frontierStep(p)).toBe('goals')
  })

  it('asks the new top goal for its why when the ranking changed', () => {
    let p = settle(setFunded(withGoals('a', 'b'), 'a', true), ...STEP_IDS.slice(0, STEP_IDS.indexOf('target')))
    p = updateGoal(p, 'a', { why: ['because'] })
    expect(frontierStep(p)).toBe('target')
    p = setFunded(setFunded(p, 'a', false), 'b', true)
    expect(frontierStep(p)).toBe('why')
  })

  it('leaves synergy out with one goal, and keeps it out once passed', () => {
    let p = setFunded(withGoals('a'), 'a', true)
    expect(walkthroughSteps(p)).not.toContain('synergy')
    p = settle(p, ...walkthroughSteps(p))
    expect(p.steps.synergy).toBe('skipped')
    expect(walkthroughDone(p)).toBe(true)
    expect(walkthroughDone({ ...p, goals: [...p.goals, newGoal('b', NOW)] })).toBe(true)
  })
})

describe('walkthroughDone', () => {
  it('needs every step, even after a goal is funded', () => {
    const p = settle(setFunded(withGoals('a', 'b'), 'a', true), ...STEP_IDS.slice(0, -1))
    expect(walkthroughDone(p)).toBe(false)
    expect(walkthroughDone(settleStep(p, 'cards'))).toBe(true)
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
    for (const id of ['wheel', 'difficulty', 'synergy', 'identity', 'worst_day', 'premortem', 'stamps', 'cards'] as const) {
      expect(stepBlocker(p, id, bare)).toBeNull()
    }
    expect(stepBlocker(withGoals(), 'first_goal')).not.toBeNull()
    expect(stepBlocker(withGoals(), 'goals')).not.toBeNull()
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
  it('parks unfunded goals when prioritize is finished', () => {
    const p = settleStep(setFunded(withGoals('a', 'b'), 'a', true), 'prioritize')
    expect(p.goals.map((g) => g.status)).toEqual(['funded', 'parked'])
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

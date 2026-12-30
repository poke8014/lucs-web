import { describe, expect, it } from 'vitest'
import { ANSWER_LENGTH, ASK_A_FRIEND, momentCards, MOMENTS, THOUGHT_LENGTH, toggleMoment } from './moments'

describe('the ready-made cards', () => {
  it('fit on an index card, and can be told apart', () => {
    for (const m of MOMENTS) {
      expect(m.thought.length, m.thought).toBeLessThanOrEqual(THOUGHT_LENGTH)
      expect(m.answer.length, m.answer).toBeLessThanOrEqual(ANSWER_LENGTH)
    }
    expect(new Set(MOMENTS.map((m) => m.id)).size).toBe(MOMENTS.length)
  })

  it('are written as "I", because the card is theirs', () => {
    for (const { thought, answer } of MOMENTS) expect(`${thought} ${answer}`).not.toMatch(/\b(?:you|your)\b/i)
  })
})

describe('momentCards', () => {
  it('has the picked ones in the order of the list, then their own', () => {
    const cards = momentCards({ moments: ['people', 'scared', 'gone'], ownMoments: [{ thought: ' I always quit ', answer: ' Start on Monday ' }] })
    expect(cards.map((c) => c.id)).toEqual(['scared', 'people', 'own-0'])
    expect(cards[2]).toEqual({ id: 'own-0', thought: 'I always quit', answer: 'Start on Monday' })
  })

  it('asks what they would tell a friend until they write it, and skips a blank thought', () => {
    const own = [{ thought: 'I always quit', answer: ' ' }, { thought: ' ', answer: 'Keep going' }]
    expect(momentCards({ ownMoments: own })).toEqual([{ id: 'own-0', thought: 'I always quit', answer: ASK_A_FRIEND }])
    expect(momentCards({})).toEqual([])
  })
})

describe('toggleMoment', () => {
  it('picks one and lets it go, and keeps the rest of the deck', () => {
    const deck = { values: ['Health first'], proof: [] }
    const picked = toggleMoment(toggleMoment(deck, 'quit'), 'scared')
    expect(picked).toEqual({ ...deck, moments: ['quit', 'scared'] })
    expect(toggleMoment(picked, 'quit').moments).toEqual(['scared'])
  })
})

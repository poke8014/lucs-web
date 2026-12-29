// The plan as a set of cards, to copy by hand, print or flip through. Pure logic.

import { formatLong } from './dates'
import { activeHabits, fundedGoals } from './plan'
import { formatAmount, formatFrequency } from './rules'
import { stampLines } from './stamps'
import type { Habit, Target, ZazenPlan } from './types'

export interface DeckCard {
  id: string
  head: string
  lines: string[]
  /** Which goal a card belongs to, for grouping. */
  goalId?: string
  /** Draw the ten stamp spots above the lines. */
  stamps?: boolean
  /** This is the back of the card before it. */
  back?: boolean
}

/**
 * The cards to reread: permanent ones first (why you're here, values, proof),
 * then each funded goal (finish line, why, future self), then the weekly
 * habits with their worst-day versions and the goal's stamp card. Empty cards are left out.
 */
export function buildDeck(plan: ZazenPlan): DeckCard[] {
  const cards: DeckCard[] = [
    {
      id: 'start',
      head: 'Start here',
      lines: ['You opened this, which means you care.', 'That is enough to begin today.'],
    },
  ]
  const values = [plan.deck.mission, ...plan.deck.values].filter((x): x is string => !!x?.trim())
  if (values.length) cards.push({ id: 'values', head: 'What I stand for', lines: values })
  const proof = plan.deck.proof.filter((x) => x.trim())
  if (proof.length) {
    cards.push({ id: 'proof', head: 'I have done hard things', lines: [...proof, 'I can do it again.'] })
  }
  for (const g of fundedGoals(plan)) {
    const finish = [g.endResult, g.target?.text && targetLine(g.target)].filter((x): x is string => !!x?.trim())
    cards.push({ id: `${g.id}-goal`, head: g.title, lines: finish, goalId: g.id })
    const why = g.why.filter((w) => w.trim())
    if (why.length || g.feeling?.trim()) {
      cards.push({
        id: `${g.id}-why`,
        head: `Why: ${g.title}`,
        lines: [...why, ...(g.feeling?.trim() ? [`I want to feel ${softCase(g.feeling.trim())}.`] : [])],
        goalId: g.id,
      })
    }
    const who = g.identity.filter((x) => x.trim())
    if (who.length) {
      cards.push({
        id: `${g.id}-who`,
        head: 'Who I am becoming',
        lines: who.map((x) => `I'm someone who ${x.trim()}`),
        goalId: g.id,
      })
    }
  }
  for (const g of fundedGoals(plan)) {
    const habits = activeHabits(g)
    for (const h of habits) cards.push(habitCard(h, g.id))
    // The stamp card belongs to the paper run, so it joins the deck once that has been started.
    if (habits.length === 0 || plan.steps.stamps === 'todo') continue
    cards.push({
      id: `${g.id}-stamps`,
      head: `Stamp card: ${g.title}`,
      lines: [`At ten: ${g.celebration?.trim() || 'celebrate'}`],
      goalId: g.id,
      stamps: true,
    })
    cards.push({ id: `${g.id}-steps`, head: 'What earns a stamp', lines: stampLines(g), goalId: g.id, back: true })
  }
  return cards
}

function habitCard(h: Habit, goalId: string): DeckCard {
  const lines = [`${h.action.trim() || 'Unnamed habit'}${h.amount !== undefined ? `, ${formatAmount(h.amount, h.unit)}` : ''}`]
  if (h.cue?.trim()) lines.push(`When: ${h.cue.trim()}`)
  if (h.minimumVersion.trim()) lines.push(`Worst day: ${h.minimumVersion.trim()}`)
  return { id: `${h.id}-habit`, head: capitalize(formatFrequency(h.perWeek)), lines, goalId }
}

/** The target in the words a friend could check, with its number if it has one. */
export function finishLine(t: Target): string {
  const text = (t.checkable === false && t.proof?.trim()) || t.text.trim()
  return t.amount !== undefined ? `${text} (${formatAmount(t.amount, t.unit)})` : text
}

export function targetLine(t: Target): string {
  return `By ${formatLong(t.due)}: ${finishLine(t)}`
}

/** "Calm" -> "calm" for mid-sentence use; leaves "NYC" and "I" alone. */
export function softCase(s: string): string {
  if (s.length > 1 && s[1] === s[1].toLowerCase() && s[0] !== 'I') return s.charAt(0).toLowerCase() + s.slice(1)
  return s
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

import { Front } from './CardFaces'
import type { CardKind } from './lib/deck'

type Kind = Exclude<CardKind, 'about'>

/** What each kind of card is for. The other side is for the moment someone needs it. */
const USES: { kind: Kind; name: string; use: string; withFriends?: string }[] = [
  { kind: 'goal', name: 'Goal', use: 'Forgot why? Turn it over. Your dots go there too.' },
  { kind: 'step', name: 'Weekly step', use: 'Rough day? Turn it over for the small version.' },
  { kind: 'slip', name: 'What could get in the way', use: 'It happened? Turn it over for your way back.' },
  {
    kind: 'stamps',
    name: 'Stamp card',
    use: 'Reached a milestone? Stamp it. Full? Turn it over.',
    withFriends: 'Reached a milestone? A friend stamps it. Full? Turn it over.',
  },
  { kind: 'ideal', name: 'My ideal self', use: 'Did something they would do? Write it on the back as proof.' },
  { kind: 'moment', name: 'Hard moments', use: 'That thought again? Turn it over.' },
]

/** A pack of index cards in a binder clip, with a goal on top. */
function ClippedDeck({ goal }: { goal: string }) {
  return (
    <div className="zz-clipped" aria-hidden="true">
      <div className="zz-clipped-card">
        <Front card={{ id: 'top', kind: 'goal', goal }} />
      </div>
      <svg viewBox="0 0 64 46" className="zz-clip">
        <path d="M22 26C16 4 48 4 42 26" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M11 24h42l7 20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="currentColor" />
      </svg>
    </div>
  )
}

/** How the deck works. Ends the first run, with the cards someone has, and is a page of its own with all of them. */
export default function DeckGuide({ goal, kinds, friends }: { goal: string; kinds?: Set<CardKind>; friends?: boolean }) {
  return (
    <>
      <ClippedDeck goal={goal} />
      <p className="mt-8">Every card holds one thing. The back is for when you need it.</p>
      <dl className="mt-5 space-y-4">
        {USES.filter((u) => !kinds || kinds.has(u.kind)).map(({ kind, name, use, withFriends }) => (
          <div key={kind}>
            <dt className="font-bold">{name}</dt>
            <dd>{(friends && withFriends) || use}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6">
        Clip them together and keep them where you will see them. Swap a card when it stops fitting. Add one when
        something new comes up.
      </p>
    </>
  )
}

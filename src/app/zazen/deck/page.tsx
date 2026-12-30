import type { Metadata } from 'next'
import DeckGuide from '../DeckGuide'
import ReadPage from '../ReadPage'

export const metadata: Metadata = {
  title: 'How your deck works | Zazen',
  description: 'What each index card in your deck is for, when to turn one over, and which ones to swap.',
}

/** Links to the deck saved before 2026-12-29 come here too. The cards themselves are at /zazen/plan. */
export default function DeckPage() {
  return (
    <ReadPage page="deck" title="How your deck works">
      <div className="mt-14">
        <DeckGuide goal="Hike more this year" />
        <p className="mt-6">Goals come and go. The cards about you can stay for years.</p>
      </div>
    </ReadPage>
  )
}

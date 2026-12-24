import type { Metadata } from 'next'
import DeckView from './DeckView'

export const metadata: Metadata = {
  title: 'Your deck | Zazen',
  description: 'Your goals, reasons and weekly habits as a deck of cards to reread or print.',
}

export default function DeckPage() {
  return <DeckView />
}

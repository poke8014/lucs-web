import type { Metadata } from 'next'
import HardMomentsView from './HardMomentsView'

export const metadata: Metadata = {
  title: 'Cards for hard moments | Zazen',
  description: 'Flash cards with the thought that stops you on the front, and another way to look at it on the back.',
}

export default function HardMomentsPage() {
  return <HardMomentsView />
}

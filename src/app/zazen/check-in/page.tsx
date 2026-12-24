import type { Metadata } from 'next'
import CheckInView from './CheckInView'

export const metadata: Metadata = {
  title: 'Check-ins | Zazen',
  description: 'Weekly, monthly, quarterly and half-year reviews that shrink what slips and grow what is easy.',
}

export default function CheckInPage() {
  return <CheckInView />
}

import type { Metadata } from 'next'
import LookAheadView from './LookAheadView'

export const metadata: Metadata = {
  title: 'Look ahead | Zazen',
  description: 'Six short questions about the year in front of you. Your answers become ideas for goals.',
}

export default function LookAheadPage() {
  return <LookAheadView />
}

import type { Metadata } from 'next'
import LifeCheckView from './LifeCheckView'

export const metadata: Metadata = {
  title: 'Your life today | Zazen',
  description: 'How close each of your pillars is to your ideal self today, from 1 to 10, on gut feel.',
}

export default function LifeCheckPage() {
  return <LifeCheckView />
}

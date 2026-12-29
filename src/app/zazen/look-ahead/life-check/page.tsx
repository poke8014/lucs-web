import type { Metadata } from 'next'
import LifeCheckView from './LifeCheckView'

export const metadata: Metadata = {
  title: 'Life check | Zazen',
  description: 'Score each of your pillars from 1 to 10, on gut feel, before you look ahead.',
}

export default function LifeCheckPage() {
  return <LifeCheckView />
}

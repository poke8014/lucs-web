import type { Metadata } from 'next'
import ChangeView from './ChangeView'

export const metadata: Metadata = {
  title: 'Redesign my plan | Zazen',
  description: 'Find what gets in the way of a habit, then make it smaller, bigger or different.',
}

export default function ChangePage() {
  return <ChangeView />
}

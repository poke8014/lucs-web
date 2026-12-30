import type { Metadata } from 'next'
import Wizard from './Wizard'

export const metadata: Metadata = {
  title: 'Plan your year | Zazen',
  description:
    'A few questions take one goal to small weekly steps, a plan for the bad days, and two index cards to keep.',
}

export default function PlanPage() {
  return <Wizard />
}

import type { Metadata } from 'next'
import Wizard from './Wizard'

export const metadata: Metadata = {
  title: 'Plan your year | Zazen',
  description:
    'Gather your goals, choose three to five, find the why, and build small weekly habits with a plan for the bad days.',
}

export default function PlanPage() {
  return <Wizard />
}

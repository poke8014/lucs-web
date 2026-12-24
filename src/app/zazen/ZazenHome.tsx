'use client'

import { fundedGoals, hasAnyProgress } from './lib/plan'
import Intro from './Intro'
import { usePlan } from './usePlan'

export default function ZazenHome() {
  const { ready, plan } = usePlan()
  if (!ready || !plan) return <Intro resume={false} />
  if (fundedGoals(plan).length === 0) return <Intro resume={hasAnyProgress(plan)} />
  return <Intro resume />
}

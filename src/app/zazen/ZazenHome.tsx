'use client'

import Dashboard from './Dashboard'
import { fundedGoals, hasAnyProgress } from './lib/plan'
import Intro from './Intro'
import { usePlan } from './usePlan'

/** Intro until something is funded; the week's dashboard after. */
export default function ZazenHome() {
  const { ready, plan, today, update, replace, startOver } = usePlan()
  if (!ready || !plan || !today) return <Intro resume={false} />
  if (fundedGoals(plan).length === 0) return <Intro resume={hasAnyProgress(plan)} />
  return <Dashboard plan={plan} today={today} update={update} replace={replace} startOver={startOver} />
}

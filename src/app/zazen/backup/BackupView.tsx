'use client'

import Link from 'next/link'
import { walkthroughDone } from '../lib/flow'
import PageTop from '../PageTop'
import { BackupTools } from '../PlanTools'
import { CardHead, LoadingCard } from '../ui'
import { usePlan } from '../usePlan'

export default function BackupView() {
  const { ready, plan, replace, startOver } = usePlan()
  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <PageTop plan={plan} guide="backup" />
      {!ready || !plan ? (
        <LoadingCard />
      ) : (
        <div className="zz-card">
          <CardHead title="Backup" />
          <BackupTools plan={plan} replace={replace} startOver={startOver} />
          {!walkthroughDone(plan) && (
            <p className="mt-6">
              <Link href="/zazen/plan" className="zz-link">
                Go to your goal
              </Link>
            </p>
          )}
        </div>
      )}
    </main>
  )
}

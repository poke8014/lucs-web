'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { walkthroughDone } from './lib/flow'
import { hasAnyProgress } from './lib/plan'
import Intro from './Intro'
import { LoadingCard } from './ui'
import { usePlan } from './usePlan'

/** The start screen until the first goal has a plan; the finished plan after. */
export default function ZazenHome() {
  const router = useRouter()
  const { ready, plan } = usePlan()
  const done = ready && !!plan && walkthroughDone(plan)
  useEffect(() => {
    if (done) router.replace('/zazen/plan?step=summary')
  }, [done, router])

  if (!ready || !plan) return <Intro resume={false} />
  if (!done) return <Intro resume={hasAnyProgress(plan)} />
  return (
    <main className="mx-auto w-full max-w-[52rem] px-4 pt-5 sm:px-6 sm:pt-8">
      <LoadingCard />
    </main>
  )
}

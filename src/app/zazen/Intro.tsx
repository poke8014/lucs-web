import Link from 'next/link'
import { StampSpots } from './CardFace'

/** The sample stack: what a finished goal looks like on cards. */
function SampleStack() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[24rem] w-full max-w-[22rem]">
      <div className="zz-card absolute inset-x-6 top-0 rotate-[-4deg] px-5 py-4">
        <p className="zz-card-head !mb-2 !pb-1.5 text-sm font-bold">Why</p>
        <p className="zz-hand text-lg leading-snug">So bills stop scaring me.</p>
      </div>
      <div className="zz-card absolute inset-x-3 top-[6rem] rotate-[2.5deg] px-5 py-4">
        <p className="zz-card-head !mb-2 !pb-1.5 text-sm font-bold">Every Monday</p>
        <p className="zz-hand text-lg leading-snug">Transfer $75 to savings.</p>
        <p className="zz-hand text-lg leading-snug">Worst day: $20.</p>
      </div>
      <div className="zz-card absolute inset-x-0 top-[12.25rem] rotate-[-0.8deg] px-5 py-4">
        <p className="zz-card-head !mb-2 !pb-1.5 text-sm font-bold">Stamp card: $900 by March 31</p>
        <StampSpots filled={4} />
        <p className="zz-hand text-lg leading-snug">At ten: the group cooks me dinner.</p>
      </div>
    </div>
  )
}

export default function Intro({ resume }: { resume: boolean }) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      <div className="mb-10 flex items-baseline justify-between gap-4">
        <Link href="/" className="zz-hint no-underline hover:underline">
          lucttang.dev
        </Link>
      </div>

      <section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="mb-3 text-lg font-bold">Zazen</p>
          <h1 className="text-[clamp(2.2rem,1.6rem+3vw,3.6rem)] font-bold leading-[1.05] tracking-[-0.02em] text-balance">
            Plan the year on a few cards.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg text-[var(--zz-muted)] text-pretty">
            Start with one goal. Answer one question at a time to work out why it matters and which
            small steps get you there. When you are ready, write it on real cards, collect stamps from your
            friends, and celebrate together at ten.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/zazen/plan" className="zz-btn zz-btn-primary">
              {resume ? 'Continue where you left off' : 'Start planning'}
            </Link>
            <span className="zz-hint">Set aside up to 30 minutes. Your answers stay in this browser, no account.</span>
          </div>
        </div>
        <SampleStack />
      </section>

      <section aria-labelledby="how-h" className="mt-16 max-w-[40rem]">
        <h2 id="how-h" className="zz-title">
          After planning, it happens in person
        </h2>
        <p className="mt-3 text-[var(--zz-muted)] text-pretty">
          Once your goal has a plan, copy it onto a few index cards and bring them when the group meets. Say what you did, and a friend stamps it. If something
          keeps slipping, work out a smaller step together. Change comes slowly at first, so the plan
          is built to survive your bad weeks too.
        </p>
      </section>
    </main>
  )
}

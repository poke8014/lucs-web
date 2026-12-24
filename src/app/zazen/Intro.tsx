import Link from 'next/link'

const CHAPTERS = [
  {
    name: 'Gather',
    text: 'Score the parts of your life, then write down every goal you have in mind.',
  },
  {
    name: 'Choose',
    text: 'Sort them by how hard they are, see which ones help each other, and fund three to five.',
  },
  {
    name: 'Why',
    text: 'Find the reason under each goal and picture the person who already lives it.',
  },
  {
    name: 'Build',
    text: 'Set a 90-day target, small weekly habits you are sure of, a worst-day version, and a plan for what could go wrong.',
  },
]

/** The sample stack: what a finished goal looks like on cards. */
function SampleStack() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[20.5rem] w-full max-w-[22rem]">
      <div className="zz-card absolute inset-x-6 top-0 rotate-[-4deg] px-5 py-4">
        <p className="zz-card-head !mb-2 !pb-1.5 text-sm font-bold">Why</p>
        <p className="zz-hand text-lg leading-snug">So a surprise bill is just an errand.</p>
      </div>
      <div className="zz-card absolute inset-x-3 top-[6rem] rotate-[2.5deg] px-5 py-4">
        <p className="zz-card-head !mb-2 !pb-1.5 text-sm font-bold">Every Monday</p>
        <p className="zz-hand text-lg leading-snug">Transfer 75 € to savings.</p>
        <p className="zz-hand text-lg leading-snug">Worst day: 20 €.</p>
      </div>
      <div className="zz-card absolute inset-x-0 top-[12.25rem] rotate-[-0.8deg] px-5 py-4">
        <p className="zz-card-head !mb-2 !pb-1.5 text-sm font-bold">By March 31</p>
        <p className="zz-hand text-xl leading-snug">900 € toward three months of bills.</p>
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
            Write down everything you want, fund the few that matter, find the reason under each
            one, and turn it into a small weekly habit with a plan for bad days. Then check in each
            week and adjust, without guilt.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/zazen/plan" className="zz-btn zz-btn-primary">
              {resume ? 'Continue your plan' : 'Start planning'}
            </Link>
            <span className="zz-hint">About 30 minutes. Saved only in this browser, no account.</span>
          </div>
        </div>
        <SampleStack />
      </section>

      <section aria-labelledby="how-h" className="mt-16">
        <h2 id="how-h" className="zz-title mb-6">
          Four chapters, then a rhythm
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map((c, i) => (
            <li key={c.name} className="zz-card !p-5">
              <p className="zz-card-head !mb-3 !pb-2 font-bold">
                {i + 1}. {c.name}
              </p>
              <p className="text-[0.95rem]">{c.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[40rem] text-[var(--zz-muted)]">
          After that, a short review every week, a check-in on your focus habit each month, a new
          90-day target each quarter, and a look back at the whole picture every six months. Habits
          that keep slipping get smaller. Habits that get easy get bigger.
        </p>
      </section>
    </main>
  )
}

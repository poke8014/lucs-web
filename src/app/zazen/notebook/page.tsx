import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Dot, DotGuide, type DotSize } from '../Dots'

export const metadata: Metadata = {
  title: 'Keep it going on paper | Zazen',
  description: 'How to set up a notebook page with dots, so your plan works without a screen.',
}

const WEEKS: { week: string; dots: DotSize[] }[] = [
  { week: 'Jan 4', dots: ['big', 'medium', 'big'] },
  { week: 'Jan 11', dots: ['small'] },
  { week: 'Jan 18', dots: ['medium', 'small', 'big'] },
  { week: 'Jan 25', dots: [] },
]

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 space-y-4">
      <h2 className="zz-title">{title}</h2>
      {children}
    </section>
  )
}

function SamplePage() {
  return (
    <div
      role="img"
      aria-label="A sample notebook page: the habit and its rough-day version at the top, then one line for each week with a dot for each session."
      className="zz-card mx-auto w-full max-w-[24rem] !py-5"
    >
      <p className="zz-hand zz-card-head !mb-3 !pb-2 text-xl leading-snug">Run, 3 times a week</p>
      <p className="zz-hand mb-3 text-lg leading-snug">Rough day: walk 10 minutes</p>
      {WEEKS.map((w) => (
        <div key={w.week} className="flex min-h-11 items-center gap-4 border-b border-[var(--zz-rule)]">
          <span className="zz-hand w-16 text-lg">{w.week}</span>
          <span className="flex gap-2">
            {w.dots.map((size, i) => (
              <Dot key={i} size={size} />
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}

/** The dot system, for people to set up by hand. The site never records it. */
export default function NotebookPage() {
  return (
    <main className="mx-auto w-full max-w-[40rem] px-4 pb-20 pt-5 text-[1.05rem] leading-relaxed text-pretty sm:px-6 sm:pt-8">
      <Link href="/zazen" className="text-lg font-bold no-underline">
        Zazen
      </Link>
      <h1 className="mt-12 text-[clamp(2.2rem,1.6rem+3vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.02em]">
        Keep it going on paper
      </h1>
      <p className="mt-5 text-xl text-[var(--zz-muted)]">
        Your card is enough. If you would rather have more room, a notebook page works the same way.
      </p>

      <Part title="Set up the page">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Write your habit at the top, with your rough-day version under it.</li>
          <li>Give each week its own line, and write the date it starts.</li>
          <li>Keep the notebook open where the habit happens, with a pen on it.</li>
        </ol>
        <div className="pt-2">
          <SamplePage />
        </div>
      </Part>

      <Part title="Draw a dot each time">
        <p>Right after each session, draw one dot on this week&rsquo;s line. Its size is how far you got.</p>
        <div className="zz-card !py-5">
          <DotGuide />
        </div>
        <p>
          Every size counts. An empty line isn&rsquo;t a failure, and there is nothing to make up for. Start
          the next line and draw one small dot.
        </p>
      </Part>

      <Part title="After your first few dots">
        <p>
          Nobody knows how hard a goal is until they have tried it. So this is your first check-in, alone or
          with friends: look at the dots and ask how hard it feels.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Too hard?</strong> Small dots, or few of them. Write a smaller habit.
          </li>
          <li>
            <strong>About right?</strong> Change nothing.
          </li>
          <li>
            <strong>Too easy?</strong> Big dots without much effort. Add a little more, or one more day.
          </li>
          <li>
            <strong>Awkward?</strong> That is what new feels like. It isn&rsquo;t a sign to stop.
          </li>
        </ul>
      </Part>

      <Part title="When something keeps slipping">
        <p>
          A low point doesn&rsquo;t mean you picked the wrong goal. In{' '}
          <a href="https://pubmed.ncbi.nlm.nih.gov/2980864/" className="underline">
            one study
          </a>
          , more than half of the people who kept a New Year&rsquo;s resolution for two years slipped along the way.
        </p>
        <p>
          Two empty lines in a row usually mean the habit is too big for your life right now. Cross it out
          and write a smaller one: fewer days, less time, or your rough-day version as the whole plan.
        </p>
        <p>
          If you want help choosing, <Link href="/zazen/change" className="underline">Redesign my plan</Link>{' '}
          asks what gets in the way and suggests a fix.
        </p>
      </Part>

      <p className="mt-12">
        <Link href="/zazen" className="zz-btn zz-btn-primary">
          Back to your plan
        </Link>
      </p>
    </main>
  )
}

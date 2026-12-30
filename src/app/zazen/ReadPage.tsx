import Link from 'next/link'
import type { ReactNode } from 'react'
import { ReadTop, type TabId } from './PageTop'

/** The shell of the pages that are only for reading. Each has its own tab. */
export default function ReadPage({ page, title, intro, children }: { page: TabId; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    // As wide as the deck, so the tabs stay where they are. Only the text is narrower.
    <main className="mx-auto w-full max-w-[52rem] px-4 pb-20 pt-5 sm:px-6 sm:pt-8">
      <ReadTop page={page} />
      <div className="mx-auto max-w-[37rem] text-[1.05rem] leading-relaxed text-pretty">
        <h1 className="mt-10 text-[clamp(2.2rem,1.6rem+3vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.02em]">{title}</h1>
        {intro && <p className="mt-5 text-xl text-[var(--zz-muted)]">{intro}</p>}
        {children}
        <p className="mt-12">
          <Link href="/zazen" className="zz-btn zz-btn-primary">
            Back to your deck
          </Link>
        </p>
      </div>
    </main>
  )
}

export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 space-y-4">
      <h2 className="zz-title">{title}</h2>
      {children}
    </section>
  )
}

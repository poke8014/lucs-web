import type { Metadata } from 'next'
import { Atkinson_Hyperlegible_Next } from 'next/font/google'
import './zazen.css'

// One easy-to-read font for the questions and the answers. Cursive was hard to
// read for one of the first testers (planning/zazen/CONTEXT.md).
const printed = Atkinson_Hyperlegible_Next({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-zz-print',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://lucttang.dev'),
  title: 'Zazen | Plan a goal on one card',
  description:
    'Consistent effort, lasting momentum. A few questions turn a goal into small steps, and the plan goes on one index card, so you can follow it without coming back.',
}

export default function ZazenLayout({ children }: { children: React.ReactNode }) {
  return <div className={`zazen ${printed.variable}`}>{children}</div>
}

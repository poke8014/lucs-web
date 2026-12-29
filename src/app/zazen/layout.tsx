import type { Metadata } from 'next'
import { Atkinson_Hyperlegible, Kalam } from 'next/font/google'
import './zazen.css'

// Printed type for the questions, handwriting for the person's answers.
const printed = Atkinson_Hyperlegible({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-zz-print',
})

const hand = Kalam({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-zz-hand',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://lucttang.dev'),
  title: 'Zazen | Plan a goal on one card',
  description:
    'Consistent effort, lasting momentum. A few questions turn a goal into small steps, and the plan goes on one index card, so you can follow it without coming back.',
}

export default function ZazenLayout({ children }: { children: React.ReactNode }) {
  return <div className={`zazen ${printed.variable} ${hand.variable}`}>{children}</div>
}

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
  title: 'Zazen | Plan your year on a few cards',
  description:
    'Guided questions to find out why a goal matters and break it into small steps. Write them on real index cards, collect stamps from friends, and celebrate together at ten.',
}

export default function ZazenLayout({ children }: { children: React.ReactNode }) {
  return <div className={`zazen ${printed.variable} ${hand.variable}`}>{children}</div>
}

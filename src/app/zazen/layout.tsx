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
    'Break big goals into breath-sized steps. Guided questions help you find out why each one matters, and the plan goes on paper, so you can follow it without coming back.',
}

export default function ZazenLayout({ children }: { children: React.ReactNode }) {
  return <div className={`zazen ${printed.variable} ${hand.variable}`}>{children}</div>
}

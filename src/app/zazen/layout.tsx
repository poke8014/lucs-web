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
    'Write down your goals, fund the three to five that matter, find the why, and turn each one into small weekly habits with honest check-ins.',
}

export default function ZazenLayout({ children }: { children: React.ReactNode }) {
  return <div className={`zazen ${printed.variable} ${hand.variable}`}>{children}</div>
}

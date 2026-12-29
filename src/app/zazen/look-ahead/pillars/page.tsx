import type { Metadata } from 'next'
import PillarsView from './PillarsView'

export const metadata: Metadata = {
  title: 'What is your life made of? | Zazen',
  description: 'A short read about the parts of a life, and a way to choose the ones that hold yours up.',
}

export default function PillarsPage() {
  return <PillarsView />
}

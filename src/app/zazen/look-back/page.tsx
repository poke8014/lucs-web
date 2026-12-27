import type { Metadata } from 'next'
import LookBackView from './LookBackView'

export const metadata: Metadata = {
  title: 'Look back | Zazen',
  description: 'Five short questions about the year behind you, once your first goal has a plan.',
}

export default function LookBackPage() {
  return <LookBackView />
}

import type { Metadata } from 'next'
import IdealSelfView from './IdealSelfView'

export const metadata: Metadata = {
  title: 'Your ideal self | Zazen',
  description: 'Dream big: what your ideal self has and does in each part of life that matters to you.',
}

export default function IdealSelfPage() {
  return <IdealSelfView />
}

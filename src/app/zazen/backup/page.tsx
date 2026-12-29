import type { Metadata } from 'next'
import BackupView from './BackupView'

export const metadata: Metadata = {
  title: 'Backup | Zazen',
  description: 'Save your plan to a file, load it on another device, or start over.',
}

export default function BackupPage() {
  return <BackupView />
}

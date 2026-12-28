import { redirect } from 'next/navigation'

/** The check-ins are gone, but calendar files saved before 2026-12-28 still link here. */
export default function CheckInPage() {
  redirect('/zazen/change')
}

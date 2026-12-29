import { redirect } from 'next/navigation'

/** The cards are the plan page now. Links saved before 2026-12-29 still come here. */
export default function DeckPage() {
  redirect('/zazen')
}

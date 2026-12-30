import type { Metadata } from 'next'
import { Back, Front } from '../CardFaces'
import { DotGuide } from '../Dots'
import type { DeckCard } from '../lib/deck'
import ReadPage, { Part } from '../ReadPage'

export const metadata: Metadata = {
  title: 'What is zazen? | Zazen',
  description:
    'Zazen is seated meditation in Zen Buddhism. What it is, the one idea this goal planner borrows from it, and where to learn the real thing.',
}

/** Sources and the check of each claim: planning/zazen/method.md. */
const LINKS = [
  {
    href: 'https://www.sotozen.com/eng/zazen/howto/',
    label: 'How to do zazen',
    note: 'step by step, from the Soto Zen school',
  },
  {
    href: 'https://www.sotozen.com/eng/library/leaflet/chairzazen/pdf/chair_zazen.pdf',
    label: 'Zazen in a chair',
    note: 'a short leaflet from the same school (PDF)',
  },
  {
    href: 'https://www.lionsroar.com/the-enduring-teachings-of-suzuki-roshi/',
    label: 'Two chapters by Shunryu Suzuki',
    note: 'including the one on posture, at Lion’s Roar',
  },
  {
    href: 'https://www.lionsroar.com/intention-is-the-practice/',
    label: 'Intention is the practice',
    note: 'Norman Fischer on vows, at Lion’s Roar',
  },
]

/** What a finished goal looks like. */
const SAMPLES: DeckCard[] = [
  { id: 'goal', kind: 'goal', goal: 'Save $5,000 for emergencies', why: 'So a car repair is an errand, not a crisis' },
  { id: 'step', kind: 'step', often: 'Once a week', action: 'Move $125 to savings', when: 'I pour Monday’s coffee' },
]

export default function AboutPage() {
  return (
    <ReadPage
      page="about"
      title="What is zazen?"
      intro="Zazen is seated meditation, and it is at the heart of Zen Buddhism. This goal planner is named after it and borrows one idea from it."
    >

      <Part title="Sit, drift, come back">
        <p>
          You sit upright on a cushion, a bench or a chair. Your hands rest in your lap, your eyes stay
          slightly open, and you breathe through your nose without trying to control it.
        </p>
        <p>
          Your mind will wander. When you notice, you come back to the posture, as many times as it takes.
        </p>
      </Part>

      <Part title="The posture is already the practice">
        <p>
          The name was inspired by <cite>Zen Mind, Beginner&rsquo;s Mind</cite>{' '}
          by Shunryu Suzuki. For him, taking the posture isn&rsquo;t a warm-up for something better later. It is the practice. He
          doesn&rsquo;t measure it in hours either: even a moment counts, if you are fully in it.
        </p>
        <p>
          That makes it easier to begin. There is no free hour to find first, only a posture to take.
        </p>
      </Part>

      <Part title="What this planner borrows">
        <p>
          <strong>Showing up counts.</strong> Each time you work on your goal, draw a dot on your card, or
          in a notebook. Its size is how far you got, and every size counts.
        </p>
        <div className="zz-card !py-5">
          <DotGuide />
        </div>
        <p>
          <strong>A miss means coming back.</strong> There is no streak to lose. When you notice you have
          drifted, you take the posture again.
        </p>
        <p>
          <strong>One thing at a time.</strong> One goal to start with, one question on each card. Stop
          whenever you like, and your place is kept.
        </p>
      </Part>

      <Part title="Where it differs">
        <p>
          Zazen is done without trying to gain anything, and this is a page about goals. Some Zen teachers
          hold the two together with a vow: a direction you never finish, with goals as steps along the
          way. So here, the goal gives you a direction, and the practice is what you do today.
        </p>
        <p>
          Planning a goal isn&rsquo;t meditation, and this page doesn&rsquo;t teach zazen. For that, start
          with the links at the end.
        </p>
      </Part>

      <Part title="After planning, it lives on paper">
        <p>
          Once your goal has a plan, it goes on two index cards. One has the goal, with your why on the back. The
          other has what you will do each week, with room for your dots on the back. More cards make a deck. From
          then on the deck is all you need, so there is no reason to keep checking this page.
        </p>
        <p>
          If you plan with friends, each of you makes one more card, with your milestones on it. When you reach
          one, a friend stamps it. When the card is full, celebrate.
        </p>
        <div className="mx-auto max-w-[24rem] space-y-9 pt-2 sm:max-w-none">
          {SAMPLES.map((card) => (
            <div key={card.id} className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="zz-card grid min-h-[13rem] rotate-[-0.8deg]">
                <Front card={card} />
              </div>
              <div className="zz-card grid min-h-[13rem] rotate-[0.6deg]">
                <Back card={card} />
              </div>
            </div>
          ))}
        </div>
      </Part>

      <Part title="Learn more">
        <ul className="space-y-3">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="font-bold underline underline-offset-[3px]">
                {l.label}
              </a>
              <span className="text-[var(--zz-muted)]">, {l.note}</span>
            </li>
          ))}
        </ul>
      </Part>
    </ReadPage>
  )
}

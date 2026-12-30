import { Back, Front } from './CardFaces'
import type { DeckCard } from './lib/deck'
import { cx } from './ui'

/** Both sides of one card, laid out to copy by hand. */
export default function CopyCard({ card }: { card: DeckCard }) {
  return (
    // Ten milestones need the width of the page.
    <div className={cx('grid gap-5', card.kind !== 'stamps' && 'sm:grid-cols-2')}>
      <section className="flex flex-col">
        <h2 className="zz-hint mb-1">Front</h2>
        <div className="zz-index">
          <Front card={card} />
        </div>
      </section>
      <section className="flex flex-col">
        <h2 className="zz-hint mb-1">Back</h2>
        <div className="zz-index">
          <Back card={card} />
        </div>
      </section>
    </div>
  )
}

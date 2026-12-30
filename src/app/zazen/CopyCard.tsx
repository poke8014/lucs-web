import { Back, Front } from './CardFaces'
import type { DeckCard } from './lib/deck'
import { cx } from './ui'

/** Both sides of one card, laid out to copy by hand. With more than one to copy, `name` says which. */
export default function CopyCard({ card, name }: { card: DeckCard; name?: string }) {
  return (
    // Ten milestones need the width of the page.
    <div className={cx('grid gap-5', card.kind !== 'stamps' && 'sm:grid-cols-2')}>
      <section className="flex flex-col">
        <h2 className="zz-hint mb-1">{name ? `${name}, front` : 'Front'}</h2>
        <div className="zz-index">
          <Front card={card} />
        </div>
      </section>
      <section className="flex flex-col">
        <h2 className="zz-hint mb-1">{name ? `${name}, back` : 'Back'}</h2>
        <div className="zz-index">
          <Back card={card} />
        </div>
      </section>
    </div>
  )
}

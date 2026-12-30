import { cx } from './ui'

/** A blank card with a plus in the middle: the way to one more. */
export default function PlusCard({ label, className, onClick }: { label: string; className?: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} className={cx('zz-plus-card', className)} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-9">
        <path d="M12 3v18M3 12h18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    </button>
  )
}

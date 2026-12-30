import type { ReactNode } from 'react'

/**
 * A link from another page to one step of the planner. A plain link on purpose:
 * in a production build the Next.js router can swap `?step=` for the one it
 * loaded first, and open the wrong step. The plan is saved as the page unloads.
 */
export default function StepLink({
  href,
  className,
  children,
  'aria-current': current,
}: {
  href: string
  className?: string
  children: ReactNode
  'aria-current'?: 'page'
}) {
  return (
    <a href={href} className={className} aria-current={current}>
      {children}
    </a>
  )
}

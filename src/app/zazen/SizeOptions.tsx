'use client'

import type { SizeOption } from './lib/rules'

/** Pick-one list of smaller (or bigger) versions of a habit. */
export default function SizeOptions({
  options,
  onPick,
  empty,
}: {
  options: SizeOption[]
  onPick: (o: SizeOption) => void
  empty?: string
}) {
  if (options.length === 0) {
    return empty ? <p className="zz-hint">{empty}</p> : null
  }
  return (
    <ul className="flex flex-col gap-2">
      {options.map((o) => (
        <li key={o.id}>
          <button type="button" className="zz-chip w-full" onClick={() => onPick(o)}>
            {o.label}
          </button>
        </li>
      ))}
    </ul>
  )
}

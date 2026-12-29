/**
 * The dots someone draws on their paper habit card or in a notebook, one per session, bigger the
 * more they got done. The app explains them and shows samples. It never records
 * or counts them.
 */
export type DotSize = 'small' | 'medium' | 'big'

const DOTS: { size: DotSize; name: string; earned: string }[] = [
  { size: 'small', name: 'Small dot', earned: 'You took the posture: shoes on, notebook open.' },
  { size: 'medium', name: 'Medium dot', earned: 'You did your rough-day version.' },
  { size: 'big', name: 'Big dot', earned: 'You did all of it.' },
]

export function Dot({ size }: { size: DotSize }) {
  return <span className="zz-dot" data-size={size} aria-hidden="true" />
}

/** What earns each size. */
export function DotGuide() {
  return (
    <ul className="space-y-1.5">
      {DOTS.map((d) => (
        <li key={d.size} className="flex items-start gap-3">
          <Dot size={d.size} />
          <span>
            <span className="font-bold">{d.name}.</span> {d.earned}
          </span>
        </li>
      ))}
    </ul>
  )
}

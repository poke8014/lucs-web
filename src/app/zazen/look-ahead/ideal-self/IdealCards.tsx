import { IDEAL_LENGTH, MAX_IDEALS } from '../../lib/ideal'
import PlusCard from '../../PlusCard'
import { LineText, useLines, type Examples } from '../../ui'

/** An index card for each answer, written on the card it becomes, and a blank one with a plus for the next. */
export default function IdealCards({
  pillar,
  lines,
  placeholder,
  onChange,
}: {
  pillar: string
  lines: string[]
  placeholder?: Examples
  onChange: (lines: string[]) => void
}) {
  const { rows, adding, canAdd, add, write, remove } = useLines(lines, onChange, MAX_IDEALS)
  const label = `${pillar}: I'm someone who`
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {rows.map((row, i) => (
        <li key={i} className="relative">
          {/* A label, so a tap anywhere on the card starts writing. */}
          <label className="zz-index zz-write-card">
            <span className="zz-face">
              <span className="zz-face-label">I&rsquo;m someone who</span>
              <LineText
                aria-label={rows.length > 1 ? `${label} ${i + 1}` : label}
                value={row}
                maxLength={IDEAL_LENGTH}
                placeholder={placeholder}
                autoFocus={i > 0 && adding}
                // It finishes a sentence, and phones start every line with a capital.
                autoCapitalize="none"
                onChange={(e) => write(i, e.target.value)}
                onKeyDown={(e) => {
                  if (canAdd && e.key === 'Enter' && !e.nativeEvent.isComposing) add()
                }}
              />
            </span>
          </label>
          {(row || rows.length > 1) && (
            <button
              type="button"
              className="zz-x absolute right-1 top-1"
              aria-label={row ? `Remove "${row}"` : 'Remove the blank card'}
              onClick={() => remove(i)}
            >
              ×
            </button>
          )}
        </li>
      ))}
      {canAdd && (
        <li>
          <PlusCard label={`Add another card: ${pillar}`} className="h-full" onClick={add} />
        </li>
      )}
    </ul>
  )
}

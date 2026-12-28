'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

export function CardHead({
  title,
  lede,
  subject,
}: {
  title: ReactNode
  lede?: ReactNode
  /** The goal this card is about, written in hand above the question. */
  subject?: ReactNode
}) {
  return (
    <header className="zz-card-head">
      {subject && <p className="zz-hand mb-1 text-xl leading-snug">{subject}</p>}
      <h1 className="zz-title">{title}</h1>
      {lede && <p className="zz-lede">{lede}</p>}
    </header>
  )
}

/** A labelled field: printed label, optional hint, then the writing line. */
export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: ReactNode
  hint?: ReactNode
  children: ReactNode
  htmlFor?: string
}) {
  return (
    <div className="space-y-1">
      <label className="zz-label" htmlFor={htmlFor}>
        {label}
      </label>
      {hint && <span className="zz-hint">{hint}</span>}
      {children}
    </div>
  )
}

/** One example, or several that are each shown once while the field is selected and empty. */
export type Examples = string | readonly string[]

const EXAMPLE_MS = 5000

/**
 * Lays examples over a field and rolls to the next one, downwards, every few
 * seconds while the field has focus. After one round it rests on the last, so
 * nothing moves while someone is thinking. Native placeholder text can't be
 * moved, so it is kept for assistive tech and drawn here instead (zazen.css
 * hides it).
 *
 * Fields inside one [data-examples-together] roll as a pair when either has
 * focus, so "1500" keeps its "$".
 */
function RollingExamples({
  examples,
  className,
  children,
  after,
}: {
  examples: readonly string[]
  className?: string
  after?: ReactNode
  children: (placeholder: string) => ReactNode
}) {
  const box = useRef<HTMLSpanElement>(null)
  const [turn, setTurn] = useState(0)
  const count = examples.length

  useEffect(() => {
    const own = box.current
    if (!own || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pair = own.closest<HTMLElement>('[data-examples-together]')
    const scope = pair ?? own
    const last = count - 1
    let shown = 0
    let timer: ReturnType<typeof setInterval> | undefined
    const stop = () => clearInterval(timer)
    const start = () => {
      stop()
      if (shown >= last) return
      timer = setInterval(() => {
        // A filled field stands still. In a pair it keeps count, unseen, to stay in step.
        if (!pair && !own.querySelector(':placeholder-shown')) return
        shown += 1
        setTurn(shown)
        if (shown >= last) stop()
      }, EXAMPLE_MS)
    }
    scope.addEventListener('focusin', start)
    scope.addEventListener('input', start)
    scope.addEventListener('focusout', stop)
    // An autofocused field already has focus by now.
    if (scope.contains(document.activeElement)) start()
    return () => {
      stop()
      scope.removeEventListener('focusin', start)
      scope.removeEventListener('input', start)
      scope.removeEventListener('focusout', stop)
    }
  }, [count])

  const current = examples[turn]
  return (
    <span ref={box} className={cx('zz-examples', className)}>
      {children(current)}
      <span className="zz-example-window" aria-hidden="true">
        {turn > 0 && (
          <span key={turn - 1} className="zz-example-out">
            {examples[turn - 1]}
          </span>
        )}
        <span key={turn} className={turn > 0 ? 'zz-example-in' : undefined}>
          {current}
        </span>
      </span>
      {after}
    </span>
  )
}

type WithExamples<T> = Omit<T, 'placeholder'> & { placeholder?: Examples }

/** A field that is never more than a few characters: numbers, units, names of areas. */
export function LineInput({
  placeholder,
  className,
  ...props
}: WithExamples<InputHTMLAttributes<HTMLInputElement>>) {
  if (typeof placeholder === 'object') {
    return (
      <RollingExamples examples={placeholder} className={className}>
        {(example) => <input type="text" autoComplete="off" {...props} placeholder={example} className="zz-line" />}
      </RollingExamples>
    )
  }
  return (
    <input type="text" autoComplete="off" {...props} placeholder={placeholder} className={cx('zz-line', className)} />
  )
}

type TextProps = WithExamples<Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value'>> & { value: string }

/**
 * Handwriting that wraps. The box is as tall as its text, and never shorter
 * than its longest example, so nothing jumps while the examples roll. Hidden
 * copies of the text do the measuring (.zz-grow in zazen.css).
 */
function GrowingText({
  placeholder,
  className,
  multiline,
  onChange,
  onKeyDown,
  ...props
}: TextProps & { multiline: boolean }) {
  const examples = typeof placeholder === 'object' ? placeholder : placeholder ? [placeholder] : []
  const field = (example?: string) => (
    <textarea
      rows={1}
      autoComplete="off"
      enterKeyHint={multiline ? undefined : 'next'}
      {...props}
      placeholder={example}
      className="zz-area"
      onChange={(e) => {
        // Pasted line breaks have no place in a one-line answer.
        if (!multiline && e.target.value.includes('\n')) e.target.value = e.target.value.replace(/\s*\n\s*/g, ' ')
        onChange?.(e)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (multiline || e.key !== 'Enter' || e.nativeEvent.isComposing || e.defaultPrevented) return
        e.preventDefault()
        e.currentTarget.form?.requestSubmit()
      }}
    />
  )
  const sizers = [...examples, props.value].map((text, i) => (
    <span key={i} className="zz-sizer" aria-hidden="true">
      {/* The zero-width space gives an empty last line its height. */}
      {`${text}\u200b`}
    </span>
  ))
  const box = cx('zz-grow', multiline && 'zz-grow-tall', className)
  if (typeof placeholder === 'object') {
    return (
      <RollingExamples examples={placeholder} className={box} after={sizers}>
        {field}
      </RollingExamples>
    )
  }
  return (
    <span className={box}>
      {field(placeholder)}
      {sizers}
    </span>
  )
}

/** A short answer: wraps when it has to. Enter submits its form. */
export function LineText(props: TextProps) {
  return <GrowingText {...props} multiline={false} />
}

/** A longer answer: starts at two lines, and Enter makes a new one. */
export function LineArea(props: TextProps) {
  return <GrowingText {...props} multiline />
}

/** A line field with its label wired up. */
export function LineField({
  label,
  hint,
  value,
  onChange,
  placeholder,
  multiline,
  maxLength = 280,
}: {
  label: ReactNode
  hint?: ReactNode
  value: string | undefined
  onChange: (v: string) => void
  placeholder?: Examples
  multiline?: boolean
  maxLength?: number
}) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      {multiline ? (
        <LineArea
          id={id}
          value={value ?? ''}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <LineText
          id={id}
          value={value ?? ''}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  )
}

/**
 * An editable list of short lines. Existing lines edit in place; the blank
 * line at the bottom adds a new one on Enter or with the Add button.
 */
export function StringList({
  items,
  onChange,
  placeholder,
  addLabel = 'Add',
  max = 12,
  prefix,
  label,
}: {
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: Examples
  addLabel?: string
  max?: number
  /** Printed text before each line, e.g. "I'm someone who". */
  prefix?: string
  /** Accessible name for the new-line input. */
  label: string
}) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const v = draft.trim()
    if (!v || items.length >= max) return
    onChange([...items, v])
    setDraft('')
  }
  return (
    <div className="space-y-1">
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className={cx('flex items-end gap-x-2', prefix && 'flex-wrap sm:flex-nowrap')}>
            {prefix && <span className="basis-full text-[0.95rem] font-bold sm:shrink-0 sm:basis-auto sm:pb-1.5">{prefix}</span>}
            <LineText
              aria-label={`${label} ${i + 1}`}
              value={item}
              maxLength={200}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
              onBlur={(e) => {
                if (!e.target.value.trim()) onChange(items.filter((_, j) => j !== i))
              }}
            />
            <button
              type="button"
              className="zz-x"
              aria-label={`Remove "${item}"`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {items.length < max && (
        <div className={cx('flex items-end gap-x-2', prefix && 'flex-wrap sm:flex-nowrap')}>
          {prefix && <span className="basis-full text-[0.95rem] font-bold sm:shrink-0 sm:basis-auto sm:pb-1.5">{prefix}</span>}
          <LineText
            aria-label={label}
            value={draft}
            maxLength={200}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                add()
              }
            }}
          />
          <button type="button" className="zz-btn zz-btn-small" onClick={add} disabled={!draft.trim()}>
            {addLabel}
          </button>
        </div>
      )}
    </div>
  )
}

export interface ChoiceOption<T extends string> {
  value: T
  label: ReactNode
  hint?: ReactNode
}

/** Single choice as a row (or stack) of chips. */
export function Choice<T extends string>({
  options,
  value,
  onChange,
  label,
  stacked,
}: {
  options: ChoiceOption<T>[]
  value: T | undefined
  onChange: (v: T) => void
  label: string
  stacked?: boolean
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('flex gap-2', stacked ? 'flex-col' : 'flex-wrap')}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={cx('zz-chip', stacked && 'w-full')}
          onClick={() => onChange(o.value)}
        >
          <span>
            <span className="block">{o.label}</span>
            {o.hint && <span className="zz-hint font-normal">{o.hint}</span>}
          </span>
        </button>
      ))}
    </div>
  )
}

/** A row of numbers, e.g. 1-10 for a life-area score. */
export function NumberPad({
  from,
  to,
  value,
  onChange,
  label,
}: {
  from: number
  to: number
  value: number | undefined
  onChange: (n: number) => void
  label: string
}) {
  const nums = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="zz-pad"
      data-wide={nums.length > 7 ? '' : undefined}
      style={{ '--zz-pad-n': Math.min(nums.length, 7) } as CSSProperties}
    >
      {nums.map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => onChange(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}

/** Join names for prose: "A", "A and B", "A, B and C". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** Placeholder while localStorage loads: an empty card, same footprint. */
export function LoadingCard() {
  return (
    <div className="zz-card min-h-[18rem]" aria-busy="true">
      <span className="sr-only">Loading your plan</span>
    </div>
  )
}

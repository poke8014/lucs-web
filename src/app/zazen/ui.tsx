'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { exampleMs } from './lib/examples'

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

/** The question, and nothing under it: the examples in the field do the explaining. */
export function CardHead({
  title,
  subject,
}: {
  title: ReactNode
  /** The goal this card is about, written in hand above the question. */
  subject?: ReactNode
}) {
  return (
    <header className="zz-card-head">
      {subject && <p className="zz-hand mb-1 text-xl leading-snug">{subject}</p>}
      <h1 className="zz-title">{title}</h1>
    </header>
  )
}

/** The psychology behind a question, for whoever wants it. Opens in place, so it works by touch and keyboard. */
export function WhyTip({ text, source }: { text: string; source: string }) {
  return (
    <details className="zz-tip">
      <summary>Why this question?</summary>
      <p>
        {text} <span className="zz-hint">{source}</span>
      </p>
    </details>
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

/** One example, or several that take turns while the field is selected and empty. */
export type Examples = string | readonly string[]

/**
 * Lays examples over a field and rolls to the next one, downwards, every few
 * seconds while the cursor is in that field. Only that one: every other field
 * stands still (a rule in planning/zazen/CONTEXT.md). After one round it rests,
 * then goes around again at half the speed (exampleMs). Native placeholder text
 * can't be moved, so it is kept for assistive tech and drawn here instead
 * (zazen.css hides it). Also used for one example, or none: a field can lose its
 * examples with the first letter typed, and it has to stay the same field.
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
  children: (placeholder: string | undefined) => ReactNode
}) {
  const box = useRef<HTMLSpanElement>(null)
  const [turn, setTurn] = useState(0)
  const count = examples.length

  useEffect(() => {
    const own = box.current
    if (!own || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let shown = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const stop = () => clearTimeout(timer)
    const start = () => {
      stop()
      timer = setTimeout(() => {
        // A filled field stands still.
        if (own.querySelector(':placeholder-shown')) {
          shown += 1
          setTurn((t) => t + 1)
        }
        start()
      }, exampleMs(shown, count))
    }
    own.addEventListener('focusin', start)
    own.addEventListener('input', start)
    own.addEventListener('focusout', stop)
    // An autofocused field already has focus by now.
    if (own.contains(document.activeElement)) start()
    return () => {
      stop()
      own.removeEventListener('focusin', start)
      own.removeEventListener('input', start)
      own.removeEventListener('focusout', stop)
    }
  }, [count])

  const current = count > 0 ? examples[turn % count] : undefined
  return (
    <span ref={box} className={cx('zz-examples', className)}>
      {children(current)}
      {count > 0 && (
        <span className="zz-example-window" aria-hidden="true">
          {turn > 0 && (
            <span key={turn - 1} className="zz-example-out">
              {examples[(turn - 1) % count]}
            </span>
          )}
          <span key={turn} className={turn > 0 ? 'zz-example-in' : undefined}>
            {current}
          </span>
        </span>
      )}
      {after}
    </span>
  )
}

/** A field that is never more than a few characters: a number, a unit, a swap. */
export function LineInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" autoComplete="off" {...props} className={cx('zz-line', className)} />
}

type TextProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'placeholder'> & {
  value: string
  placeholder?: Examples
}

/** Pasted line breaks have no place in a one-line answer. The cursor stays where it was. */
function flattenLines(el: HTMLTextAreaElement) {
  if (!el.value.includes('\n')) return
  const flat = (text: string) => text.replace(/\s*\n\s*/g, ' ')
  const at = flat(el.value.slice(0, el.selectionStart)).length
  el.value = flat(el.value)
  el.setSelectionRange(at, at)
}

/**
 * Handwriting that wraps. The box is as tall as its text, and never shorter
 * than its longest example, so nothing jumps while the examples roll. Hidden
 * copies of the text do the measuring (.zz-grow in zazen.css).
 */
function GrowingText({
  placeholder,
  className,
  multiline,
  autoFocus,
  onChange,
  onKeyDown,
  ...props
}: TextProps & { multiline: boolean }) {
  const examples = typeof placeholder === 'string' ? [placeholder] : (placeholder ?? [])
  const field = useRef<HTMLTextAreaElement>(null)
  // A field that opens with the cursor in it starts in front of its text. An
  // answer that is already there gets carried on from its end instead.
  useEffect(() => {
    const el = field.current
    if (autoFocus && el && el === document.activeElement) el.setSelectionRange(el.value.length, el.value.length)
  }, [autoFocus])
  return (
    <RollingExamples
      examples={examples}
      className={cx('zz-grow', multiline && 'zz-grow-tall', className)}
      after={[...examples, props.value].map((text, i) => (
        <span key={i} className="zz-sizer" aria-hidden="true">
          {/* The zero-width space gives an empty last line its height. */}
          {`${text}\u200b`}
        </span>
      ))}
    >
      {(example) => (
        <textarea
          rows={1}
          autoComplete="off"
          enterKeyHint="next"
          {...props}
          ref={field}
          autoFocus={autoFocus}
          placeholder={example}
          className="zz-area"
          onChange={(e) => {
            if (!multiline) flattenLines(e.target)
            onChange?.(e)
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e)
            if (!multiline && e.key === 'Enter' && !e.nativeEvent.isComposing) e.preventDefault()
          }}
        />
      )}
    </RollingExamples>
  )
}

/** A short answer: wraps when it has to, and never holds a line break. */
export function LineText(props: TextProps) {
  return <GrowingText {...props} multiline={false} />
}

/** A longer answer: starts at two lines. Enter makes a new one, except in the planner (plan/useEnterForNext.ts). */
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
  autoFocus,
  enterKeyHint,
  autoCapitalize,
}: {
  label: ReactNode
  hint?: ReactNode
  value: string | undefined
  onChange: (v: string) => void
  placeholder?: Examples
  multiline?: boolean
  maxLength?: number
  autoFocus?: boolean
  /** What the Enter key of a phone's keyboard says. "next" unless told otherwise. */
  enterKeyHint?: 'next' | 'enter'
  /** "none" for an answer that finishes a sentence, or phones start it with a capital. */
  autoCapitalize?: 'none'
}) {
  const id = useId()
  const Line = multiline ? LineArea : LineText
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <Line
        id={id}
        value={value ?? ''}
        placeholder={placeholder}
        maxLength={maxLength}
        autoFocus={autoFocus}
        autoCapitalize={autoCapitalize}
        {...(enterKeyHint && { enterKeyHint })}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  )
}

/**
 * An editable list of short lines. Every line is saved as it is typed, the
 * newest one included, so leaving the page by any route keeps it.
 */
export function StringList({
  items,
  onChange,
  placeholder,
  addLabel = 'Add another',
  max = 12,
  maxLength = 200,
  prefix,
  label,
  autoFocus,
  enterAdds,
  autoCapitalize,
  head,
}: {
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: Examples
  addLabel?: string
  max?: number
  maxLength?: number
  /** Printed text before each line, e.g. "I'm someone who". */
  prefix?: string
  /** Accessible name for each line. */
  label: string
  /** Start in the first line. */
  autoFocus?: boolean
  /** For a page with no next step to go to: Enter opens another line instead. */
  enterAdds?: boolean
  /** "none" for lines that finish a sentence, or phones start them with a capital. */
  autoCapitalize?: 'none'
  /** For one of several lists on a page: its name, with a plus beside it instead of a button under it. */
  head?: ReactNode
}) {
  const [adding, setAdding] = useState(false)
  const rows = items.length === 0 || adding ? [...items, ''] : items
  const canAdd = rows.length < max && !!rows[rows.length - 1].trim()
  const write = (i: number, v: string) => {
    if (i < items.length) return onChange(items.map((x, j) => (j === i ? v : x)))
    // The first letter turns the blank line into a real one.
    setAdding(false)
    onChange([...items, v])
  }
  const remove = (i: number) => {
    if (i < items.length) onChange(items.filter((_, j) => j !== i))
    else setAdding(false)
  }
  return (
    <div className={head ? undefined : 'space-y-3'}>
      {head && (
        <div className="flex items-end justify-between gap-2">
          {head}
          <button
            type="button"
            className={cx('zz-x', !(canAdd && rows.length < max) && 'invisible')}
            aria-label={`${addLabel}: ${label}`}
            onClick={() => setAdding(true)}
          >
            +
          </button>
        </div>
      )}
      <ul className="space-y-1">
        {rows.map((row, i) => (
          <li key={i} className={cx('flex items-end gap-x-2', prefix && 'flex-wrap sm:flex-nowrap')}>
            {prefix && <span className="basis-full font-bold sm:shrink-0 sm:basis-auto sm:pb-1.5">{prefix}</span>}
            <LineText
              aria-label={rows.length > 1 ? `${label} ${i + 1}` : label}
              value={row}
              maxLength={maxLength}
              placeholder={placeholder}
              autoFocus={i === 0 ? autoFocus : adding}
              autoCapitalize={autoCapitalize}
              onChange={(e) => write(i, e.target.value)}
              onKeyDown={(e) => {
                if (enterAdds && canAdd && e.key === 'Enter' && !e.nativeEvent.isComposing) setAdding(true)
              }}
            />
            <button
              type="button"
              className={cx('zz-x', !row && rows.length === 1 && 'invisible')}
              aria-label={row ? `Remove "${row}"` : 'Remove the empty line'}
              onClick={() => remove(i)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {!head && rows.length < max && (
        <button type="button" className="zz-btn zz-btn-small" onClick={() => setAdding(true)} disabled={!canAdd}>
          {addLabel}
        </button>
      )}
    </div>
  )
}

export interface ChoiceOption<T extends string> {
  value: T
  label: ReactNode
  hint?: ReactNode
}

const ARROWS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/** Arrow keys move through a radiogroup and choose, the way native radio buttons do. */
function onRadioKeys(e: KeyboardEvent<HTMLElement>) {
  const step = ARROWS[e.key]
  if (!step) return
  const radios = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')]
  const at = radios.findIndex((r) => r === document.activeElement)
  if (at < 0) return
  e.preventDefault()
  const next = radios[(at + step + radios.length) % radios.length]
  next.focus()
  next.click()
}

/** Tab stops once per group: on the choice made, or on the first when there is none. */
function radioTabIndex(checked: boolean, anyChecked: boolean, i: number): 0 | -1 {
  return checked || (!anyChecked && i === 0) ? 0 : -1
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
  const any = options.some((o) => o.value === value)
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx('flex gap-2', stacked ? 'flex-col' : 'flex-wrap')}
      onKeyDown={onRadioKeys}
    >
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          tabIndex={radioTabIndex(value === o.value, any, i)}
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
      onKeyDown={onRadioKeys}
    >
      {nums.map((n, i) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          tabIndex={radioTabIndex(value === n, value !== undefined, i)}
          onClick={() => onChange(n)}
        >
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

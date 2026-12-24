'use client'

import { useId, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import type { Goal } from './lib/types'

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

export function LineInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" autoComplete="off" {...props} className={cx('zz-line', props.className)} />
}

export function LineArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={2} {...props} className={cx('zz-area', props.className)} />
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
  placeholder?: string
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
        <LineInput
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
  placeholder?: string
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
          <li key={i} className="flex items-end gap-2">
            {prefix && <span className="shrink-0 pb-1.5 text-[0.95rem] font-bold">{prefix}</span>}
            <LineInput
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
        <div className="flex items-end gap-2">
          {prefix && <span className="shrink-0 pb-1.5 text-[0.95rem] font-bold">{prefix}</span>}
          <LineInput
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

/** Which funded goal a per-goal step is working on. */
export function GoalTabs({
  goals,
  currentId,
  onSelect,
}: {
  goals: Goal[]
  currentId: string
  onSelect: (id: string) => void
}) {
  const index = goals.findIndex((g) => g.id === currentId)
  if (goals.length <= 1) return null
  return (
    <nav aria-label="Funded goals" className="mb-5 space-y-2">
      <p className="zz-hint">
        Goal {index + 1} of {goals.length}
      </p>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap">
        {goals.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={g.id === currentId}
            className="zz-chip max-w-[14rem] shrink-0"
            onClick={() => onSelect(g.id)}
          >
            <span className="truncate">{g.title || 'Untitled goal'}</span>
          </button>
        ))}
      </div>
    </nav>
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

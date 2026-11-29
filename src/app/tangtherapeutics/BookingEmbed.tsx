'use client'

import Cal, { getCalApi } from '@calcom/embed-react'
import { useEffect, useState } from 'react'
import { SCHEDULES, SESSIONS } from './sessions'

const CAL_USER = 'luc-tang-2rszne'
// Swap anyway if Cal.com never reports ready, so its own loading/error state shows.
const READY_TIMEOUT_MS = 8000

// Every schedule × length combination is its own Cal.com embed.
const EMBEDS = SCHEDULES.flatMap((schedule) =>
  SESSIONS.map((session) => ({
    id: `${schedule.slug}-${session.minutes}`,
    calLink: `${CAL_USER}/${schedule.slug}?duration=${session.bookedMinutes}`,
  })),
)

function Toggle<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: T; text: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            style={{
              background: active ? '#7B5040' : 'transparent',
              color: active ? '#FAF7F2' : '#7B5040',
              border: `1.5px solid ${active ? '#7B5040' : '#B8917C'}`,
              padding: '0.55rem 1.4rem',
              borderRadius: '2rem',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {option.text}
          </button>
        )
      })}
    </div>
  )
}

export default function BookingEmbed() {
  const [schedule, setSchedule] = useState<string>(SCHEDULES[0].slug)
  const [minutes, setMinutes] = useState<number>(SESSIONS[0].minutes)
  const selected = `${schedule}-${minutes}`
  // Cal's inline embed only reads calLink on first mount, so each combination gets
  // its own instance. All load with the page so switching is quick. If one is picked
  // before it is ready, the previous calendar stays on screen until it is.
  const [ready, setReady] = useState<string[]>([])
  const [lastReady, setLastReady] = useState<string | null>(null)
  const isReady = ready.includes(selected)
  if (isReady && lastReady !== selected) setLastReady(selected)
  const visible = isReady ? selected : (lastReady ?? selected)
  const pending = visible !== selected

  useEffect(() => {
    const timers = EMBEDS.map(({ id }) => {
      const markReady = () => setReady((prev) => (prev.includes(id) ? prev : [...prev, id]))
      getCalApi({ namespace: id }).then((cal) => {
        cal('on', { action: 'linkReady', callback: markReady })
        cal('on', { action: 'linkFailed', callback: markReady })
        cal('ui', {
          theme: 'light',
          hideEventTypeDetails: true,
          layout: 'month_view',
          cssVarsPerTheme: {
            light: { 'cal-brand': '#7B5040' },
            dark: { 'cal-brand': '#7B5040' },
          },
        })
      })
      return setTimeout(markReady, READY_TIMEOUT_MS)
    })
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div>
      <Toggle
        label="Day of week"
        options={SCHEDULES.map((s) => ({ value: s.slug as string, text: s.label }))}
        value={schedule}
        onChange={setSchedule}
      />
      <Toggle
        label="Massage length"
        options={SESSIONS.map((s) => ({ value: s.minutes as number, text: `${s.minutes} min` }))}
        value={minutes}
        onChange={setMinutes}
      />

      {/* Height is reserved so the note doesn't shift the calendar. */}
      <p role="status" style={{ minHeight: '1.5rem', fontSize: '0.875rem', color: '#7A5C4A' }}>
        {pending ? 'Loading times…' : ''}
      </p>

      <div aria-busy={pending} style={{ position: 'relative', minHeight: '500px' }}>
        {EMBEDS.map((embed) => {
          const shown = embed.id === visible
          return (
            <div
              key={embed.id}
              // While pending, the old calendar must not take bookings for the wrong choice.
              inert={!shown || pending}
              style={
                shown
                  ? { opacity: pending ? 0.4 : 1, transition: 'opacity 150ms' }
                  : // Out of flow but still full width, so Cal.com can lay itself out.
                    { position: 'absolute', inset: '0 0 auto 0', height: 0, overflow: 'hidden', visibility: 'hidden' }
              }
            >
              <Cal
                namespace={embed.id}
                calLink={embed.calLink}
                config={{ layout: 'month_view', theme: 'light' }}
                style={{ width: '100%', minHeight: '500px' }}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

'use client'

import Cal, { getCalApi } from '@calcom/embed-react'
import { useEffect, useState } from 'react'

const CAL_USER = 'luc-tang-2rszne'

const SESSIONS = [
  { slug: '60min', label: '60 min' },
  { slug: '75min', label: '75 min' },
] as const

type Slug = (typeof SESSIONS)[number]['slug']

export default function BookingEmbed() {
  const [selected, setSelected] = useState<Slug>('60min')
  // Cal's inline embed only reads calLink on first mount, so each session gets its
  // own instance, mounted on first selection and kept (hidden) afterwards.
  const [opened, setOpened] = useState<Slug[]>(['60min'])

  useEffect(() => {
    for (const slug of opened) {
      getCalApi({ namespace: slug }).then((cal) => {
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
    }
  }, [opened])

  function select(slug: Slug) {
    setSelected(slug)
    setOpened((prev) => (prev.includes(slug) ? prev : [...prev, slug]))
  }

  return (
    <div>
      <div
        role="group"
        aria-label="Session length"
        style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}
      >
        {SESSIONS.map((session) => {
          const active = session.slug === selected
          return (
            <button
              key={session.slug}
              type="button"
              aria-pressed={active}
              onClick={() => select(session.slug)}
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
              {session.label}
            </button>
          )
        })}
      </div>

      {SESSIONS.filter((session) => opened.includes(session.slug)).map((session) => (
        <div key={session.slug} hidden={session.slug !== selected}>
          <Cal
            namespace={session.slug}
            calLink={`${CAL_USER}/${session.slug}`}
            config={{ layout: 'month_view', theme: 'light' }}
            style={{ width: '100%', minHeight: '500px' }}
          />
        </div>
      ))}
    </div>
  )
}

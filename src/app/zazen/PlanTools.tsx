'use client'

import { useId, useRef, useState } from 'react'
import { WEEKDAY_NAMES } from './lib/dates'
import { buildIcs } from './lib/ics'
import { emptyPlan } from './lib/plan'
import { exportPlanJson, IMPORT_ERRORS, importPlanJson } from './lib/storage'
import type { ZazenPlan } from './lib/types'
import { downloadText } from './download'
import type { PlanUpdate } from './usePlan'

/** Review day and time, plus the calendar file for all four check-ins. */
export function CheckInSchedule({ plan, update }: { plan: ZazenPlan; update: PlanUpdate }) {
  const ids = useId()
  const download = () =>
    downloadText(
      'zazen-check-ins.ics',
      buildIcs({
        startDate: plan.startDate,
        settings: plan.settings,
        origin: window.location.origin,
        now: new Date().toISOString(),
      }),
      'text/calendar',
    )
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <label className="zz-label" htmlFor={`${ids}-day`}>
            Weekly review on
          </label>
          <select
            id={`${ids}-day`}
            className="zz-select"
            value={plan.settings.reviewDay}
            onChange={(e) =>
              update((p) => ({ ...p, settings: { ...p.settings, reviewDay: Number(e.target.value) } }))
            }
          >
            {WEEKDAY_NAMES.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="zz-label" htmlFor={`${ids}-time`}>
            At
          </label>
          <input
            id={`${ids}-time`}
            type="time"
            className="zz-small-input"
            value={plan.settings.reviewTime}
            onChange={(e) =>
              e.target.value &&
              update((p) => ({ ...p, settings: { ...p.settings, reviewTime: e.target.value } }))
            }
          />
        </div>
      </div>
      <p className="zz-hint">
        The calendar file adds four repeating events: a 15-minute review every{' '}
        {WEEKDAY_NAMES[plan.settings.reviewDay]}, then a check-in on the last day of each month,
        each quarter, and each half of the year. Each one links back here.
      </p>
      <button type="button" className="zz-btn" onClick={download}>
        Add check-ins to your calendar
      </button>
    </div>
  )
}

/** Backup, restore and start over. The plan lives only in this browser. */
export function BackupTools({
  plan,
  replace,
  startOver,
}: {
  plan: ZazenPlan
  replace: (p: ZazenPlan) => void
  startOver: () => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const backup = () =>
    downloadText(
      `zazen-plan-${new Date().toISOString().slice(0, 10)}.json`,
      exportPlanJson(plan, new Date().toISOString()),
      'application/json',
    )

  const restore = async (file: File) => {
    const now = new Date()
    const result = importPlanJson(await file.text(), emptyPlan(now.toISOString().slice(0, 10), now.toISOString()))
    if (!result.ok) {
      setMessage({ ok: false, text: IMPORT_ERRORS[result.error] })
      return
    }
    if (
      plan.goals.length > 0 &&
      !window.confirm('Loading this backup replaces the plan in this browser. Continue?')
    ) {
      return
    }
    replace(result.plan)
    setMessage({ ok: true, text: 'Backup loaded.' })
  }

  return (
    <div className="space-y-3">
      <p className="zz-hint">
        Your plan lives only in this browser. Nothing is sent anywhere. A backup file lets you move
        it to another device or restore it later.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="zz-btn" onClick={backup}>
          Download a backup
        </button>
        <button type="button" className="zz-btn" onClick={() => fileRef.current?.click()}>
          Load a backup
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void restore(f)
            e.target.value = ''
          }}
        />
        <button
          type="button"
          className="zz-btn zz-btn-quiet"
          onClick={() => {
            if (
              window.confirm(
                'Start over with an empty plan? Download a backup first if you might want this one back.',
              )
            ) {
              startOver()
              setMessage({ ok: true, text: 'Started a fresh plan.' })
            }
          }}
        >
          Start over
        </button>
      </div>
      {message && (
        <p role="status" className={message.ok ? 'zz-note zz-note-ok' : 'zz-note zz-note-warn'}>
          {message.text}
        </p>
      )}
    </div>
  )
}

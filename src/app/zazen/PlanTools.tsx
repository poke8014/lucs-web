'use client'

import { useRef, useState } from 'react'
import { emptyPlan } from './lib/plan'
import { exportPlanJson, IMPORT_ERRORS, importPlanJson } from './lib/storage'
import type { ZazenPlan } from './lib/types'
import { downloadText } from './download'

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

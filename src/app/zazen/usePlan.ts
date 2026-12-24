'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { toDateString } from './lib/dates'
import { emptyPlan } from './lib/plan'
import { loadPlan, savePlan, STORAGE_KEY } from './lib/storage'
import type { DateString, ZazenPlan } from './lib/types'

const SAVE_DEBOUNCE_MS = 400

export type PlanUpdate = (fn: (plan: ZazenPlan) => ZazenPlan) => void

interface Loaded {
  plan: ZazenPlan
  today: DateString
}

function freshPlan(): Loaded {
  const now = new Date()
  const today = toDateString(now)
  return { plan: emptyPlan(today, now.toISOString()), today }
}

/**
 * The plan for every Zazen page. SSR-safe: `ready` is false until
 * localStorage has been read after mount. Writes are debounced and flushed
 * when the page hides or the component unmounts, so a quick navigation
 * never drops the last edit. Another tab's save reloads this one.
 */
export function usePlan() {
  const [state, setState] = useState<Loaded | null>(null)
  const latest = useRef<ZazenPlan | null>(null)
  const loaded = useRef<ZazenPlan | null>(null)
  const dirty = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    if (dirty.current && latest.current) {
      savePlan(latest.current)
      dirty.current = false
    }
  }, [])

  useEffect(() => {
    const fresh = freshPlan()
    const plan = loadPlan(fresh.plan)
    loaded.current = plan
    // One-time hydration from localStorage, after mount, so the server render
    // and the client's first render agree.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ plan, today: fresh.today })

    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return
      const next = loadPlan(freshPlan().plan)
      loaded.current = next
      dirty.current = false
      setState((s) => (s ? { ...s, plan: next } : s))
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [flush])

  useEffect(() => {
    if (!state) return
    latest.current = state.plan
    if (state.plan === loaded.current) return
    dirty.current = true
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(flush, SAVE_DEBOUNCE_MS)
  }, [state, flush])

  const update: PlanUpdate = useCallback((fn) => {
    setState((s) => (s ? { ...s, plan: fn(s.plan) } : s))
  }, [])

  /** Replace the whole plan (import, start over) and save it right away. */
  const replace = useCallback((plan: ZazenPlan) => {
    savePlan(plan)
    loaded.current = plan
    dirty.current = false
    setState((s) => (s ? { ...s, plan } : s))
  }, [])

  const startOver = useCallback(() => {
    replace(freshPlan().plan)
  }, [replace])

  return {
    ready: state !== null,
    plan: state?.plan ?? null,
    today: state?.today ?? null,
    update,
    replace,
    startOver,
  }
}

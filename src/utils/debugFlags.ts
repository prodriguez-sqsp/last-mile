// Debug feature flags. Lightweight localStorage-backed registry that
// powers the in-app DebugPanel (⌘⇧D / Ctrl+Shift+D). Flags persist
// across reloads and broadcast on change so any consumer subscribed
// via `useDebugFlags` re-renders.

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'code-canvas-pro:debug-flags'

export interface DebugFlags {
  creditWallet: boolean
  // Append future flags here — DEFAULTS + TOGGLE_ROWS (DebugPanel) must follow.
}

const DEFAULTS: DebugFlags = {
  creditWallet: false,
}

function read(): DebugFlags {
  if (typeof localStorage === 'undefined') return DEFAULTS
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    const parsed = JSON.parse(raw) as Partial<DebugFlags>
    return { ...DEFAULTS, ...parsed }
  } catch {
    return DEFAULTS
  }
}

function write(flags: DebugFlags) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flags))
  } catch {
    /* swallow quota / private-mode errors */
  }
}

const listeners = new Set<(flags: DebugFlags) => void>()
let current = read()

export function getDebugFlags(): DebugFlags {
  return current
}

export function setDebugFlag<K extends keyof DebugFlags>(key: K, value: DebugFlags[K]) {
  current = { ...current, [key]: value }
  write(current)
  for (const cb of listeners) cb(current)
}

export function subscribeDebugFlags(cb: (flags: DebugFlags) => void): () => void {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

export function useDebugFlags(): DebugFlags {
  const [flags, setFlags] = useState<DebugFlags>(current)
  useEffect(() => subscribeDebugFlags(setFlags), [])
  return flags
}

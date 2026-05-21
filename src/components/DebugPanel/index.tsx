import React from 'react'
import { useDebugFlags, setDebugFlag, type DebugFlags } from '../../utils/debugFlags'

// Floating debug panel — opens via ⌘⇧D (or Ctrl+Shift+D on non-mac).
// Each row mutates a localStorage-backed flag in `debugFlags.ts`;
// consumers using `useDebugFlags()` re-render on change.

interface DebugPanelProps {
  open: boolean
  onClose: () => void
}

type ToggleRow = {
  key: keyof DebugFlags
  label: string
  hint?: string
}

const TOGGLE_ROWS: readonly ToggleRow[] = [
  { key: 'creditWallet', label: 'Credit Wallet', hint: 'Show the toolbar credit balance' },
]

export default function DebugPanel({ open, onClose }: DebugPanelProps) {
  const flags = useDebugFlags()
  if (!open) return null
  return (
    <div
      role="dialog"
      aria-label="Debug Panel"
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        width: 280,
        background: '#1a1a1a',
        color: '#FFFFFF',
        borderRadius: 8,
        padding: 16,
        boxShadow: '0 12px 32px rgba(0,0,0,0.32)',
        zIndex: 99999,
        fontFamily: "'Geist', 'Helvetica Neue', sans-serif",
        fontSize: 13,
      }}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
      }}>
        <strong style={{ fontSize: 14, fontWeight: 600, letterSpacing: 0.1 }}>Debug</strong>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close debug panel"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'rgba(255,255,255,0.6)',
            cursor: 'pointer',
            fontSize: 20,
            lineHeight: 1,
            padding: 0,
            width: 20,
            height: 20,
          }}
        >×</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {TOGGLE_ROWS.map(({ key, label, hint }) => (
          <label key={key} style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            cursor: 'pointer',
          }}>
            <input
              type="checkbox"
              checked={flags[key]}
              onChange={(e) => setDebugFlag(key, e.target.checked as DebugFlags[typeof key])}
              style={{ marginTop: 2, cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span>{label}</span>
              {hint && (
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{hint}</span>
              )}
            </div>
          </label>
        ))}
      </div>

      <div style={{
        marginTop: 14,
        paddingTop: 10,
        borderTop: '1px solid rgba(255,255,255,0.1)',
        fontSize: 11,
        color: 'rgba(255,255,255,0.4)',
      }}>
        ⌘⇧D to toggle
      </div>
    </div>
  )
}

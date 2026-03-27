import React from 'react'

/**
 * Top Bar — Full-screen IDE modal header.
 *
 * Layout:
 *   Left:   SAVE (filled button) | EXIT (text button) | Undo | Redo
 *   Center: Component name dropdown + history icon
 *   Right:  Breakpoint toggles (desktop/tablet/mobile) | Theme toggle | Run
 */

type Breakpoint = 'desktop' | 'tablet' | 'mobile'

interface TopBarProps {
  componentName: string
  onSave: () => void
  onExit: () => void
  onUndo: () => void
  onRedo: () => void
  activeBreakpoint: Breakpoint
  onBreakpointChange: (bp: Breakpoint) => void
  onRun: () => void
  canUndo?: boolean
  canRedo?: boolean
}

export default function TopBar({
  componentName,
  onSave,
  onExit,
  onUndo,
  onRedo,
  activeBreakpoint,
  onBreakpointChange,
  onRun,
  canUndo = true,
  canRedo = false,
}: TopBarProps) {
  return (
    <header style={{
      height: 56,
      borderBottom: '1px solid #e0e0e0',
      display: 'flex',
      alignItems: 'center',
      padding: '0 16px',
      background: '#fff',
      flexShrink: 0,
    }}>
      {/* Left cluster */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={onSave} style={{
          background: '#1a1a1a',
          color: '#fff',
          border: 'none',
          padding: '6px 16px',
          borderRadius: 4,
          fontWeight: 600,
          fontSize: 12,
          letterSpacing: '0.02em',
          cursor: 'pointer',
        }}>
          SAVE
        </button>
        <button onClick={onExit} style={{
          background: 'none',
          border: 'none',
          padding: '6px 12px',
          fontWeight: 500,
          fontSize: 12,
          letterSpacing: '0.02em',
          cursor: 'pointer',
          color: '#1a1a1a',
        }}>
          EXIT
        </button>
        <div style={{ width: 1, height: 20, background: '#e0e0e0', margin: '0 4px' }} />
        <IconButton onClick={onUndo} disabled={!canUndo} title="Undo">
          <UndoIcon />
        </IconButton>
        <IconButton onClick={onRedo} disabled={!canRedo} title="Redo">
          <RedoIcon />
        </IconButton>
      </div>

      {/* Center — Component name */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <button style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: '1px solid #e0e0e0',
          borderRadius: 4,
          padding: '6px 16px',
          fontSize: 13,
          fontWeight: 500,
          cursor: 'pointer',
          color: '#1a1a1a',
          minWidth: 200,
          justifyContent: 'center',
        }}>
          {componentName}
          <ChevronDown />
        </button>
        <IconButton onClick={() => {}} title="Version history">
          <ClockIcon />
        </IconButton>
      </div>

      {/* Right cluster — Breakpoints + actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {(['desktop', 'tablet', 'mobile'] as Breakpoint[]).map(bp => (
          <IconButton
            key={bp}
            onClick={() => onBreakpointChange(bp)}
            active={activeBreakpoint === bp}
            title={bp}
          >
            <BreakpointIcon type={bp} />
          </IconButton>
        ))}
        <div style={{ width: 1, height: 20, background: '#e0e0e0', margin: '0 4px' }} />
        <IconButton onClick={() => {}} title="Theme">
          <PaintIcon />
        </IconButton>
        <IconButton onClick={onRun} title="Run">
          <PlayIcon />
        </IconButton>
      </div>
    </header>
  )
}

function IconButton({
  children,
  onClick,
  title,
  active,
  disabled,
}: {
  children: React.ReactNode
  onClick: () => void
  title: string
  active?: boolean
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
        background: active ? '#f0f0f0' : 'none',
        border: 'none',
        borderRadius: 4,
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.35 : 1,
        color: '#1a1a1a',
      }}
    >
      {children}
    </button>
  )
}

// --- Icons (simple SVG placeholders — replace with Rosetta icons) ---

function UndoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 6h6a3 3 0 1 1 0 6H8" />
      <path d="M6 4L4 6l2 2" />
    </svg>
  )
}

function RedoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ transform: 'scaleX(-1)' }}>
      <path d="M4 6h6a3 3 0 1 1 0 6H8" />
      <path d="M6 4L4 6l2 2" />
    </svg>
  )
}

function ChevronDown() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 4l3 3 3-3" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v3l2 2" />
    </svg>
  )
}

function BreakpointIcon({ type }: { type: Breakpoint }) {
  if (type === 'desktop') return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="3" width="12" height="8" rx="1" />
      <path d="M5 13h6" />
    </svg>
  )
  if (type === 'tablet') return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="2" width="10" height="12" rx="1" />
      <path d="M7 12h2" />
    </svg>
  )
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="4.5" y="2" width="7" height="12" rx="1" />
      <path d="M7 12h2" />
    </svg>
  )
}

function PaintIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2L6 8l-2 4 4-2 6-6-2-2z" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M5 3l8 5-8 5V3z" />
    </svg>
  )
}

import React, { useEffect, useRef, useState } from 'react'
import {
  UndoIcon,
  RedoIcon,
  DesktopIcon,
  MobileIcon,
  PreviewIcon,
  StopIcon,
  StyleIcon,
  AIGlyphIcon,
} from './icons'

/**
 * SiteToolbarV2 — the IDE chrome header, redesigned to match Figma:
 * Beacon Library ∙ Embedded Chat → Top Bar / Website (node 9352:173975).
 *
 * Drop-in replacement for the vendor `SiteToolbar`. Same prop surface so
 * App.tsx and EditorShell.tsx can swap without touching call sites; visual
 * design and DOM are completely rebuilt to the new spec.
 *
 * Layout (left → center → right, three equal-flex columns):
 *   Left:   SAVE pill (disabled style) | EXIT text | Undo | Redo
 *   Center: Page title ("Home") + caption ("Page · Published")
 *   Right:  Desktop/Mobile segmented control | Preview | Style | AI orb
 *
 * Tokens (from Figma):
 *   - Background: #FFFFFF
 *   - Foreground default: #0E0E0E
 *   - Foreground muted: #666666
 *   - Foreground disabled: #B7B7B7
 *   - Surface (button stack bg, segmented bg): #F2F2F2
 *   - Type: Clarkson 12/22, 0.5px tracking, uppercase for actions
 *   - Caption: Clarkson 12/16, 0px tracking, sentence case
 *   - Spacing token --space-2: 11px (gap + padding)
 */

const FOREGROUND = '#0E0E0E'
const FOREGROUND_MUTED = '#666666'
const FOREGROUND_DISABLED = '#B7B7B7'
const SURFACE_NEUTRAL = '#F2F2F2'
const SURFACE_BASE = '#FFFFFF'
const TOOLBAR_PADDING = 11
const TOOLBAR_GAP = 11
const ROW_HEIGHT = 36

const TYPE_FAMILY =
  '"Clarkson", "Helvetica Neue", Helvetica, Arial, sans-serif'

interface SiteToolbarV2Props {
  onSave?: (e: React.MouseEvent) => void
  onExit?: () => void
  onUndo?: () => void
  onRedo?: () => void
  activeBreakpoint?: 'desktop' | 'mobile'
  onBreakpointChange?: (bp: 'desktop' | 'mobile') => void
  onRun?: (e: React.MouseEvent) => void
  /** When true, the Preview/Run button renders in its active state and
   *  shows a Stop glyph instead of the Play triangle. */
  isRunActive?: boolean
  onStyles?: () => void
  isSiteStylesOpen?: boolean
  apiKey?: string
  onApiKeySave?: (key: string) => void
  /** When provided, shows the component-name chip in the center
   *  (docked-mode parity with the legacy SiteToolbar). */
  componentName?: string
  /** Page title shown in the center column. Defaults to "Home" to match
   *  the Figma frame; pages can override (e.g. "Programs"). */
  pageTitle?: string
  /** Caption shown below the page title. Defaults to "Page · Published". */
  pageStatus?: string
  /** Optional Beacon click — when omitted the orb is decorative. */
  onBeacon?: (e: React.MouseEvent) => void
  /** When true, the Beacon orb renders in its active/pressed state to mirror the
   *  open Beacon panel. */
  isBeaconOpen?: boolean
  /** Active site page id. When 'raquel' the Anthropic API-key entry pt
   *  stays visible even after a key is set and is repositioned to sit
   *  between the breakpoint segmented control and the Preview button
   *  (rather than at the start of the right cluster). */
  activePageId?: string
}

export default function SiteToolbarV2({
  onSave,
  onExit,
  onUndo,
  onRedo,
  activeBreakpoint = 'desktop',
  onBreakpointChange,
  onRun,
  isRunActive,
  onStyles,
  isSiteStylesOpen,
  apiKey,
  onApiKeySave,
  componentName,
  pageTitle = 'Home',
  pageStatus = 'Page · Published',
  onBeacon,
  isBeaconOpen,
  activePageId,
}: SiteToolbarV2Props) {
  const canUndo = false
  const canRedo = false

  return (
    <header
      role="toolbar"
      aria-label="Site editor"
      style={{
        background: SURFACE_BASE,
        display: 'flex',
        alignItems: 'center',
        gap: TOOLBAR_GAP,
        padding: TOOLBAR_PADDING,
        flexShrink: 0,
      }}
    >
      <LeftCluster
        onSave={onSave}
        onExit={onExit}
        onUndo={onUndo}
        onRedo={onRedo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
      <CenterCluster
        pageTitle={pageTitle}
        pageStatus={pageStatus}
        componentName={componentName}
      />
      <RightCluster
        activeBreakpoint={activeBreakpoint}
        onBreakpointChange={onBreakpointChange}
        onRun={onRun}
        isRunActive={isRunActive}
        onStyles={onStyles}
        isSiteStylesOpen={isSiteStylesOpen}
        onBeacon={onBeacon}
        isBeaconOpen={isBeaconOpen}
        apiKey={apiKey}
        onApiKeySave={onApiKeySave}
        activePageId={activePageId}
      />
    </header>
  )
}

// ── Left cluster: SAVE | EXIT | Undo | Redo ──────────────────────────

function LeftCluster({
  onSave,
  onExit,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: {
  onSave?: (e: React.MouseEvent) => void
  onExit?: () => void
  onUndo?: () => void
  onRedo?: () => void
  canUndo: boolean
  canRedo: boolean
}) {
  return (
    <div
      style={{
        flex: '1 0 0',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: TOOLBAR_GAP,
          borderRadius: 6,
        }}
      >
        <SaveButton onClick={onSave} />
        <ExitButton onClick={onExit} />
        <SecondaryIconButton
          ariaLabel="Undo"
          onClick={onUndo}
          disabled={!canUndo}
        >
          <UndoIcon />
        </SecondaryIconButton>
        <SecondaryIconButton
          ariaLabel="Redo"
          onClick={onRedo}
          disabled={!canRedo}
        >
          <RedoIcon />
        </SecondaryIconButton>
      </div>
    </div>
  )
}

function SaveButton({ onClick }: { onClick?: (e: React.MouseEvent) => void }) {
  // Save sits in the disabled visual state per Figma: transparent
  // surface + muted foreground (#B7B7B7). Still clickable (fires
  // confetti in the prototype).
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Save"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        height: ROW_HEIGHT,
        padding: '0 11px',
        background: hovered ? SURFACE_NEUTRAL : 'transparent',
        border: 'none',
        borderRadius: 4,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        transition: 'background 120ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <span
        style={{
          fontFamily: TYPE_FAMILY,
          fontWeight: 500,
          fontSize: 12,
          lineHeight: '22px',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          color: FOREGROUND_DISABLED,
          whiteSpace: 'nowrap',
        }}
      >
        Save
      </span>
    </button>
  )
}

function ExitButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Exit"
      style={{
        height: ROW_HEIGHT,
        padding: '0 11px',
        background: SURFACE_BASE,
        border: 'none',
        borderRadius: 4,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
      }}
    >
      <span
        style={{
          fontFamily: TYPE_FAMILY,
          fontWeight: 500,
          fontSize: 12,
          lineHeight: '22px',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          color: FOREGROUND,
          whiteSpace: 'nowrap',
        }}
      >
        Exit
      </span>
    </button>
  )
}

// ── Center cluster: Title + caption ─────────────────────────────────

function CenterCluster({
  pageTitle,
  pageStatus,
  componentName,
}: {
  pageTitle: string
  pageStatus: string
  componentName?: string
}) {
  return (
    <div
      style={{
        flex: '1 0 0',
        minWidth: 0,
        height: ROW_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <span
        style={{
          fontFamily: TYPE_FAMILY,
          fontWeight: 500,
          fontSize: 12,
          lineHeight: '16px',
          letterSpacing: 0,
          color: FOREGROUND,
          whiteSpace: 'nowrap',
        }}
      >
        {componentName ?? pageTitle}
      </span>
      <span
        style={{
          fontFamily: TYPE_FAMILY,
          fontWeight: 400,
          fontSize: 12,
          lineHeight: '16px',
          letterSpacing: 0,
          color: FOREGROUND_MUTED,
          whiteSpace: 'nowrap',
        }}
      >
        {pageStatus}
      </span>
    </div>
  )
}

// ── Right cluster: segmented control + Preview + Style + AI ─────────

function RightCluster({
  activeBreakpoint,
  onBreakpointChange,
  onRun,
  isRunActive,
  onStyles,
  isSiteStylesOpen,
  onBeacon,
  isBeaconOpen,
  apiKey,
  onApiKeySave,
  activePageId,
}: {
  activeBreakpoint: 'desktop' | 'mobile'
  onBreakpointChange?: (bp: 'desktop' | 'mobile') => void
  onRun?: (e: React.MouseEvent) => void
  isRunActive?: boolean
  onStyles?: () => void
  isSiteStylesOpen?: boolean
  onBeacon?: (e: React.MouseEvent) => void
  isBeaconOpen?: boolean
  apiKey?: string
  onApiKeySave?: (key: string) => void
  activePageId?: string
}) {
  // Raquel keeps the Anthropic glyph on the toolbar at all times (the
  // demo flow wants a visible affordance to swap keys mid-session) and
  // moves it to sit between the breakpoint segmented control and the
  // Preview button. Other pages keep the legacy position (start of the
  // cluster) and hide the icon once a key is saved.
  const apiKeyAlwaysShow = activePageId === 'raquel'
  const apiKeyAfterBreakpoint = activePageId === 'raquel'
  return (
    <div
      style={{
        flex: '1 0 0',
        minWidth: 0,
        display: 'flex',
        gap: TOOLBAR_GAP,
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      {onApiKeySave && !apiKeyAfterBreakpoint && (
        <ApiKeyField apiKey={apiKey} onSave={onApiKeySave} alwaysShow={apiKeyAlwaysShow} />
      )}
      <BreakpointSegmentedControl
        active={activeBreakpoint}
        onChange={onBreakpointChange}
      />
      {onApiKeySave && apiKeyAfterBreakpoint && (
        <ApiKeyField apiKey={apiKey} onSave={onApiKeySave} alwaysShow={apiKeyAlwaysShow} />
      )}
      <SecondaryIconButton
        ariaLabel={isRunActive ? 'Stop preview' : 'Preview'}
        onClick={onRun}
        active={isRunActive}
      >
        {isRunActive ? <StopIcon /> : <PreviewIcon />}
      </SecondaryIconButton>
      <SecondaryIconButton
        ariaLabel="Site styles"
        onClick={onStyles}
        active={isSiteStylesOpen}
      >
        <StyleIcon />
      </SecondaryIconButton>
      {!isBeaconOpen && <AIChatEntrypoint onClick={onBeacon} active={isBeaconOpen} />}
    </div>
  )
}

function BreakpointSegmentedControl({
  active,
  onChange,
}: {
  active: 'desktop' | 'mobile'
  onChange?: (bp: 'desktop' | 'mobile') => void
}) {
  // Per Figma: 96px wide, 8px outer radius, 4px inner radius. Active
  // option gets a 2px-inset white pill with a 2px radius. Inactive
  // option keeps the same hit area but no pill.
  return (
    <div
      role="radiogroup"
      aria-label="Breakpoint"
      style={{
        width: 96,
        height: ROW_HEIGHT,
        background: SURFACE_NEUTRAL,
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        padding: 0,
        position: 'relative',
      }}
    >
      <SegmentedOption
        ariaLabel="Desktop"
        active={active === 'desktop'}
        onClick={() => onChange?.('desktop')}
      >
        <DesktopIcon />
      </SegmentedOption>
      <SegmentedOption
        ariaLabel="Mobile"
        active={active === 'mobile'}
        onClick={() => onChange?.('mobile')}
      >
        <MobileIcon />
      </SegmentedOption>
    </div>
  )
}

function SegmentedOption({
  active,
  ariaLabel,
  onClick,
  children,
}: {
  active: boolean
  ariaLabel: string
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={ariaLabel}
      onClick={onClick}
      style={{
        flex: '1 0 0',
        minWidth: 0,
        height: ROW_HEIGHT,
        position: 'relative',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 2,
          background: active ? SURFACE_BASE : 'transparent',
          borderRadius: 2,
          transition: 'background 120ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <span
        style={{
          position: 'relative',
          display: 'inline-flex',
          width: 22,
          height: 22,
          alignItems: 'center',
          justifyContent: 'center',
          color: active ? FOREGROUND : FOREGROUND_MUTED,
          transition: 'color 120ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </span>
    </button>
  )
}

function SecondaryIconButton({
  children,
  onClick,
  ariaLabel,
  disabled,
  active,
}: {
  children: React.ReactNode
  onClick?: (e: React.MouseEvent) => void
  ariaLabel: string
  disabled?: boolean
  active?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  const showHover = hovered && !disabled
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: ROW_HEIGHT,
        height: ROW_HEIGHT,
        background: active
          ? SURFACE_NEUTRAL
          : showHover
          ? SURFACE_NEUTRAL
          : 'transparent',
        border: 'none',
        borderRadius: 4,
        cursor: disabled ? 'default' : 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: disabled ? FOREGROUND_DISABLED : FOREGROUND,
        padding: 0,
        transition: 'background 120ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </button>
  )
}

function AIChatEntrypoint({
  onClick,
  active,
}: {
  onClick?: (e: React.MouseEvent) => void
  active?: boolean
}) {
  // Distinct from the secondary icon buttons: 6px radius, 36px square
  // (Figma layer is exactly that). Backdrop-blur preserved from Figma
  // for the moments where the canvas peeks behind it (during scroll).
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="AI"
      aria-pressed={active}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: ROW_HEIGHT,
        height: ROW_HEIGHT,
        padding: '7.2px',
        background: active ? SURFACE_NEUTRAL : hovered ? SURFACE_NEUTRAL : 'transparent',
        backdropFilter: 'blur(40px)',
        WebkitBackdropFilter: 'blur(40px)',
        border: 'none',
        borderRadius: 6,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: FOREGROUND,
        flexShrink: 0,
        transition: 'background 120ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <span
        style={{
          width: 22,
          height: 22,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AIGlyphIcon />
      </span>
    </button>
  )
}

// ── API key field — preserved from legacy toolbar ───────────────────

function ApiKeyField({
  apiKey,
  onSave,
  alwaysShow = false,
}: {
  apiKey?: string
  onSave: (key: string) => void
  /** When true, the icon stays visible even after a key is set —
   *  clicking re-opens the popover so the user can review or update.
   *  Raquel's demo flow uses this so the Anthropic glyph is always
   *  on the toolbar. */
  alwaysShow?: boolean
}) {
  // The Figma toolbar has no API key field. To preserve the prototype's
  // generative pipeline without polluting the chrome, we render a tiny
  // 36×36 lock chip that opens a popover on click. When a key is already
  // set the chip is hidden completely — matching Figma exactly.
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(apiKey ?? '')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])
  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [open])
  if (apiKey && !alwaysShow) return null
  return (
    <div style={{ position: 'relative' }} ref={popoverRef}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-label="Set Anthropic API key"
        title="Set Anthropic API key"
        style={{
          width: ROW_HEIGHT,
          height: ROW_HEIGHT,
          padding: 0,
          background: open ? SURFACE_NEUTRAL : 'transparent',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: FOREGROUND_MUTED,
          transition: 'background 120ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5 6V4.5C5 2.567 6.567 1 8.5 1C10.433 1 12 2.567 12 4.5V6H13V14H3V6H5ZM6.5 6V4.5C6.5 3.395 7.395 2.5 8.5 2.5C9.605 2.5 10.5 3.395 10.5 4.5V6H6.5Z"
            fill="currentColor"
          />
        </svg>
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const trimmed = value.trim()
            if (!trimmed) return
            onSave(trimmed)
            setOpen(false)
          }}
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            background: SURFACE_BASE,
            border: `1px solid ${SURFACE_NEUTRAL}`,
            borderRadius: 6,
            padding: 8,
            display: 'flex',
            gap: 4,
            alignItems: 'center',
            boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
            zIndex: 100,
          }}
        >
          <input
            ref={inputRef}
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Anthropic API key"
            aria-label="Anthropic API key"
            style={{
              width: 220,
              height: 32,
              padding: '0 10px',
              border: `1px solid ${SURFACE_NEUTRAL}`,
              borderRadius: 4,
              fontFamily: TYPE_FAMILY,
              fontSize: 12,
              color: FOREGROUND,
              background: SURFACE_BASE,
              outline: 'none',
            }}
          />
          <button
            type="submit"
            style={{
              height: 32,
              padding: '0 12px',
              background: FOREGROUND,
              color: SURFACE_BASE,
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontFamily: TYPE_FAMILY,
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: 0.4,
              textTransform: 'uppercase',
            }}
          >
            Save
          </button>
        </form>
      )}
    </div>
  )
}

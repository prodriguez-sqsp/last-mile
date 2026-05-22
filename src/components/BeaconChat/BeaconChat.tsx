// BeaconChat — the right-rail chat panel.
//
// Mirrors Figma node 9352:173982 (Editor – Chat Open / Panel). Two stacked
// regions:
//
//   1. Top Bar (~52px) — New Chat + History on the left, Close on the right
//   2. Panel — empty-state hero (orb + "Design faster with Beacon[AI]"),
//      smart suggestions, and the input field at the bottom
//
// The panel is 320px wide. Its outer surface uses the same
// `--rosetta-bg-default` gray as Site Styles so the two right-rail
// experiences read as one chrome system in the editor. The Figma uses
// pure white, but inside the prototype it shares the editor's dock color.
//
// The particle orb is borrowed verbatim from `reactor-playground`.
//
// Phase 1.4 — BeaconChat is now driven by an outer state machine so the
// conversation can branch into Fluid Engine vs. Custom Code. The state
// machine itself lives in App.tsx; this component just renders the
// current `BeaconState` and emits transition events as props.

import React, { useRef, useState } from 'react'
import { ParticleSphere } from '../ParticleSphere'
import { CrossIcon, HistoryIcon, MessagePlusIcon } from './icons'
import BeaconLogo from './BeaconLogo'
import SuggestionChip from './SuggestionChip'
import ChatInput from './ChatInput'

export type BeaconState =
  | { phase: 'idle' }
  | { phase: 'awaiting-response'; userPrompt: string }
  | { phase: 'showing-chips'; userPrompt: string; responseText: string }
  | { phase: 'branching'; chosen: 'fluid-engine' | 'custom-code' }

export interface BeaconChatProps {
  state: BeaconState
  onClose: () => void
  onNewChat?: () => void
  onHistoryClick?: () => void
  onSubmit: (prompt: string) => void
  onBranchCustomCode: (prompt: string) => void
  onBranchFluidEngine: (prompt: string) => void
  /** When provided, replaces the default smart-suggestion list. */
  suggestions?: string[]
}

const DEFAULT_SUGGESTIONS = [
  'What should I do first?',
  'How do I create an email campaign',
  'Guide me through payment set-up',
]

// The panel itself paints NO background — it lets the outer chrome
// container (App.tsx / EditorShell.tsx, `--rosetta-bg-inset`) show through.
// This mirrors how Site Themes works (`background: transparent` on its root
// container), and is the only way to avoid a sub-pixel seam where two
// identically-colored paint layers butt against each other along the
// canvas's rounded left edge.
const PANEL_BG = 'transparent'

export default function BeaconChat({
  state,
  onClose,
  onNewChat,
  onHistoryClick,
  onSubmit,
  onBranchCustomCode,
  onBranchFluidEngine,
  suggestions = DEFAULT_SUGGESTIONS,
}: BeaconChatProps) {
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLDivElement>(null)

  const isIdle = state.phase === 'idle'

  const handleSubmit = (text: string) => {
    onSubmit(text)
    setDraft('')
  }

  const handleSuggestionClick = (text: string) => {
    setDraft(text)
    requestAnimationFrame(() => {
      const ta = inputRef.current?.querySelector('textarea')
      ta?.focus()
    })
  }

  return (
    <aside
      role="complementary"
      aria-label="Beacon AI chat"
      style={{
        width: 342,
        flexShrink: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: PANEL_BG,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* ─── Top Bar ───────────────────────────────────────────────────────
          Mirrors the vendor SiteThemes header geometry exactly so the
          chat's top bar reads as a sibling of Site Styles, not the
          toolbar:
            - 88px tall (vendor uses `height: 88px` on `_header_1anux_18`)
            - bottom-aligned content (vendor uses `align-items: flex-end`)
            - 27px horizontal padding (vendor `padding: 0 27px`)
          That way [+] [↻] on the left and [X] on the right land at the
          exact same vertical position and inset as SiteThemes' "Close"
          text and search icon — switching between the two panels keeps
          the header chrome perfectly stationary. */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 88,
          padding: '0 27px',
          background: PANEL_BG,
          flexShrink: 0,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ChatTopBarButton
            onClick={onNewChat}
            ariaLabel="Start new chat"
          >
            <MessagePlusIcon size={18} />
          </ChatTopBarButton>
          <ChatTopBarButton
            onClick={onHistoryClick}
            ariaLabel="Chat history"
          >
            <HistoryIcon size={18} />
          </ChatTopBarButton>
        </div>
        <ChatTopBarButton onClick={onClose} ariaLabel="Close chat">
          <CrossIcon size={18} />
        </ChatTopBarButton>
      </div>

      {/* ─── Panel body ──────────────────────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          paddingLeft: 22,
          paddingRight: 22,
          paddingTop: 16,
          paddingBottom: 16,
          background: PANEL_BG,
          overflow: 'hidden',
        }}
      >
        {/* Empty-state hero (centered vertically inside the scroll region) */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {isIdle ? (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 33,
                width: 'max-content',
              }}
            >
              <div
                style={{
                  width: 160,
                  height: 160,
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* Params proportional to reactor-playground's AssistantPanel
                    (size 300, 3000 particles, dotSize [0.4, 0.7]) scaled
                    down to a 160px canvas. `dotSize` is in absolute CSS
                    pixels (not a fraction of `size`), so it has to be
                    scaled by hand: the playground's ratio is ~0.0013-0.0023
                    of the canvas diameter. At 160px that lands around
                    [0.32, 0.55] — a touch above pure proportional scaling
                    to keep the dots visible against the chat panel's
                    white background (the playground renders on a darker
                    app shell, so its muted gray reads as higher contrast
                    there than it does here). Particle count scales by
                    area (160² / 300² ≈ 0.284) → 3000 * 0.284 ≈ 850,
                    giving the same surface density. Color is dark gray
                    for contrast on white; the playground uses a muted
                    foreground token that resolves lighter on its own
                    background. */}
                <ParticleSphere
                  size={160}
                  particleCount={850}
                  speed={0.25}
                  color="#4A4A4A"
                  dotSize={[0.32, 0.55]}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0,
                }}
              >
                <span
                  style={{
                    fontFamily: 'Clarkson, "Inter", sans-serif',
                    fontSize: 14,
                    fontWeight: 500,
                    lineHeight: 1.4,
                    color: '#0E0E0E',
                    textAlign: 'center',
                  }}
                >
                  Design faster with
                </span>
                <BeaconLogo />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  alignItems: 'flex-start',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Clarkson, "Inter", sans-serif',
                    fontSize: 12,
                    fontWeight: 400,
                    lineHeight: 1.4,
                    color: '#0E0E0E',
                    textAlign: 'center',
                    width: '100%',
                  }}
                >
                  Smart Suggestions:
                </span>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 11,
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                  }}
                >
                  {suggestions.map((s, i) => (
                    <SuggestionChip
                      key={s}
                      label={s}
                      angle={[17, 12, 12.4][i % 3]}
                      onClick={() => handleSuggestionClick(s)}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <BeaconThread
              state={state}
              onBranchCustomCode={onBranchCustomCode}
              onBranchFluidEngine={onBranchFluidEngine}
            />
          )}
        </div>

        {/* Input field — pinned to the bottom of the panel. Disabled while
            the conversation is mid-flight; New Chat resets state.phase to
            'idle' to re-enable. */}
        <div
          ref={inputRef}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 11,
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            flexShrink: 0,
            opacity: isIdle ? 1 : 0.5,
            pointerEvents: isIdle ? 'auto' : 'none',
            transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <ChatInput
            value={draft}
            onChange={setDraft}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </aside>
  )
}

// ─── Conversation thread (non-idle states) ───────────────────────────────
//
// Renders the user prompt as a chat bubble, a typing indicator while
// awaiting the response, then the response text + two branch chips
// once the response resolves. Geometry mirrors the empty-state hero's
// vertical stack so the panel doesn't jolt on transition.

interface BeaconThreadProps {
  state: Exclude<BeaconState, { phase: 'idle' }>
  onBranchCustomCode: (prompt: string) => void
  onBranchFluidEngine: (prompt: string) => void
}

function BeaconThread({ state, onBranchCustomCode, onBranchFluidEngine }: BeaconThreadProps) {
  const userPrompt =
    state.phase === 'awaiting-response' || state.phase === 'showing-chips'
      ? state.userPrompt
      : ''
  const responseText = state.phase === 'showing-chips' ? state.responseText : ''
  const isAwaiting = state.phase === 'awaiting-response'
  const showChips = state.phase === 'showing-chips'

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        overflowY: 'auto',
        paddingTop: 8,
        paddingBottom: 8,
      }}
    >
      {userPrompt && (
        <div
          style={{
            alignSelf: 'flex-end',
            maxWidth: '85%',
            padding: '10px 14px',
            borderRadius: 14,
            background: 'rgba(0, 0, 0, 0.05)',
            color: '#0E0E0E',
            fontFamily: 'Clarkson, "Inter", sans-serif',
            fontSize: 13,
            lineHeight: 1.4,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {userPrompt}
        </div>
      )}

      {isAwaiting && (
        <div
          style={{
            alignSelf: 'flex-start',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 14px',
            color: '#0E0E0E',
            fontFamily: 'Clarkson, "Inter", sans-serif',
            fontSize: 13,
          }}
          aria-live="polite"
        >
          <TypingDots />
        </div>
      )}

      {showChips && (
        <div
          style={{
            alignSelf: 'flex-start',
            maxWidth: '92%',
            padding: '10px 14px',
            borderRadius: 14,
            background: 'rgba(103, 178, 218, 0.12)',
            color: '#0E0E0E',
            fontFamily: 'Clarkson, "Inter", sans-serif',
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          {responseText}
        </div>
      )}

      {showChips && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: 8,
            alignSelf: 'flex-start',
            flexWrap: 'wrap',
            paddingLeft: 4,
          }}
        >
          <BranchChip label="Fluid Engine" onClick={() => onBranchFluidEngine(userPrompt)} />
          <BranchChip label="Custom Code" onClick={() => onBranchCustomCode(userPrompt)} />
        </div>
      )}
    </div>
  )
}

interface BranchChipProps {
  label: string
  onClick: () => void
}

function BranchChip({ label, onClick }: BranchChipProps) {
  const [hover, setHover] = React.useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 32,
        paddingLeft: 14,
        paddingRight: 14,
        borderRadius: 100,
        border: '1.3px solid #0E0E0E',
        background: hover ? '#0E0E0E' : '#FFFFFF',
        color: hover ? '#FFFFFF' : '#0E0E0E',
        fontFamily: 'Clarkson, "Inter", sans-serif',
        fontSize: 12,
        fontWeight: 500,
        lineHeight: 1.4,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition:
          'background 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {label}
    </button>
  )
}

function TypingDots() {
  return (
    <span
      style={{
        display: 'inline-flex',
        gap: 4,
        alignItems: 'center',
      }}
    >
      <Dot delay={0} />
      <Dot delay={160} />
      <Dot delay={320} />
      <style>{`
        @keyframes beacon-typing-pulse {
          0%, 60%, 100% { opacity: 0.25; transform: translateY(0); }
          30% { opacity: 1; transform: translateY(-2px); }
        }
      `}</style>
    </span>
  )
}

function Dot({ delay }: { delay: number }) {
  return (
    <span
      style={{
        width: 5,
        height: 5,
        borderRadius: '50%',
        background: '#0E0E0E',
        display: 'inline-block',
        animation: 'beacon-typing-pulse 1s ease-in-out infinite',
        animationDelay: `${delay}ms`,
      }}
    />
  )
}

// ─── Top-bar icon button ───────────────────────────────────────────────────

interface ChatTopBarButtonProps {
  children: React.ReactNode
  onClick?: () => void
  ariaLabel: string
}

function ChatTopBarButton({ children, onClick, ariaLabel }: ChatTopBarButtonProps) {
  const [hover, setHover] = React.useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 36,
        height: 36,
        borderRadius: 6,
        border: 'none',
        background: hover ? 'rgba(0, 0, 0, 0.05)' : 'transparent',
        color: '#0E0E0E',
        cursor: 'pointer',
        transition: 'background 150ms cubic-bezier(0.22, 1, 0.36, 1)',
        flexShrink: 0,
      }}
    >
      {children}
    </button>
  )
}

import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import SlotCounter from '../SlotCounter'

type ModuleState = 'idle' | 'hover' | 'more' | 'confirm' | 'complete'

const BASE_RATE = 3
const BONUS_RATE = 3.5
const BONUS_THRESHOLD = 10
const dollarsToCredits = (dollars: number) =>
  Math.floor(dollars * (dollars >= BONUS_THRESHOLD ? BONUS_RATE : BASE_RATE))
const HOVER_LINGER_MS = 400
const EXPAND_MS = 180
const CROSSFADE_MS = 200
const COMPLETE_HOLD_MS = 2000
const COUNTER_DELAY_MS = 200

const CreditIcon = () => (
  <svg width="18" height="18" viewBox="-1 -1 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="8" cy="8" r="7.25" stroke="#0E0E0E" strokeWidth="1.5" />
    <path
      d="M7.82324 5.2373C7.92085 5.13977 8.07914 5.13977 8.17676 5.2373L10.7627 7.82324C10.8602 7.92085 10.8602 8.07914 10.7627 8.17675L8.17676 10.7627C8.07915 10.8602 7.92086 10.8602 7.82324 10.7627L5.2373 8.17675C5.13977 8.07914 5.13977 7.92085 5.2373 7.82324L7.82324 5.2373Z"
      stroke="#0E0E0E"
      strokeWidth="1.5"
    />
  </svg>
)


const CrossIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="#0E0E0E" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

interface CreditModuleProps {
  onBlackConfetti: (e: React.MouseEvent) => void
}

export default function CreditModule({ onBlackConfetti }: CreditModuleProps) {
  const [state, setState] = useState<ModuleState>('idle')
  const [credits, setCredits] = useState(40)
  const [pendingAmount, setPendingAmount] = useState(0)
  const [customInput, setCustomInput] = useState('')
  const [actionsWidth, setActionsWidth] = useState(0)
  const [contentOpacity, setContentOpacity] = useState(0)
  const [completeFading, setCompleteFading] = useState(false)

  const lingerTimer = useRef<number>(0)
  const completeTimer = useRef<number>(0)
  const measuredRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputFocused = useRef(false)
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null)

  const isExpanded = state !== 'idle'

  // Measure the natural width of the actions content
  const measureActions = useCallback(() => {
    if (measuredRef.current) {
      return measuredRef.current.scrollWidth
    }
    return 0
  }, [])

  // Find a place inside the SiteToolbar to mount. Two strategies, in order:
  //   (a) Hoyd's vendor SiteToolbar renders an `<img alt="Credits">` host pill —
  //       hide it and portal into its parent's slot.
  //   (b) This branch's vendor SiteToolbar has no host pill, so fall back to
  //       prepending into the right cluster (last positioned div inside the
  //       <header data-theme="light">) before the breakpoint segmented control.
  useEffect(() => {
    let mount: HTMLElement | null = null
    let hiddenPill: HTMLElement | null = null

    const creditImg = document.querySelector('img[alt="Credits"]') as HTMLElement | null
    if (creditImg) {
      const originalPill = creditImg.parentElement
      const flexContainer = originalPill?.parentElement
      if (originalPill && flexContainer) {
        originalPill.style.display = 'none'
        hiddenPill = originalPill
        mount = document.createElement('div')
        mount.style.display = 'contents'
        flexContainer.insertBefore(mount, originalPill)
      }
    }

    if (!mount) {
      const toolbarRight =
        (document.querySelector('header[data-theme="light"] > div:last-of-type') as HTMLElement | null) ||
        (document.querySelector('[role="toolbar"] > div:last-of-type') as HTMLElement | null)
      if (toolbarRight) {
        mount = document.createElement('div')
        mount.style.display = 'flex'
        mount.style.alignItems = 'center'
        toolbarRight.insertBefore(mount, toolbarRight.firstChild)
      }
    }

    if (mount) setPortalTarget(mount)

    return () => {
      if (hiddenPill) hiddenPill.style.display = ''
      if (mount && mount.parentElement) mount.parentElement.removeChild(mount)
    }
  }, [])

  // Handle credit-change events from the rest of the app
  useEffect(() => {
    const handler = (ev: Event) => {
      const delta = (ev as CustomEvent).detail.delta
      setCredits(prev => Math.max(0, prev + delta))
    }
    window.addEventListener('credit-change', handler)
    // Re-register __creditChange to point to our state
    ;(window as any).__creditChange = (delta: number) =>
      window.dispatchEvent(new CustomEvent('credit-change', { detail: { delta } }))
    return () => window.removeEventListener('credit-change', handler)
  }, [])

  // Auto-focus input when entering MORE state
  useEffect(() => {
    if (state === 'more' && inputRef.current) {
      inputRef.current.focus()
    }
  }, [state])

  // Expansion animation: update width when state changes
  useEffect(() => {
    if (isExpanded) {
      // Allow a frame for the content to render, then measure
      requestAnimationFrame(() => {
        const w = measureActions()
        setActionsWidth(w)
        setTimeout(() => setContentOpacity(1), 50)
      })
    } else {
      setContentOpacity(0)
      setActionsWidth(0)
    }
  }, [isExpanded, state, measureActions])

  // Complete state — green in, hold, fade to white, then idle
  useEffect(() => {
    if (state !== 'complete') return
    setCompleteFading(false)

    // Start fading green → white partway through
    const fadeTimer = window.setTimeout(() => {
      setCompleteFading(true)
    }, COMPLETE_HOLD_MS - 600)

    // Go idle after full hold
    completeTimer.current = window.setTimeout(() => {
      setState('idle')
      setCompleteFading(false)
    }, COMPLETE_HOLD_MS)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(completeTimer.current)
    }
  }, [state])

  // Add credits with slot counter delay
  const confirmAdd = useCallback((dollars: number) => {
    const creditDelta = dollarsToCredits(dollars)
    setPendingAmount(dollars)
    setState('complete')
    // Delay the credit increment so slot counter starts after fill begins
    setTimeout(() => {
      setCredits(prev => prev + creditDelta)
    }, COUNTER_DELAY_MS)
  }, [])

  const handleMouseEnter = () => {
    clearTimeout(lingerTimer.current)
    if (state === 'idle') {
      setState('hover')
    }
  }

  const handleMouseLeave = () => {
    if (state === 'complete') return
    if (state === 'confirm') return
    if (state === 'more' && inputFocused.current) return

    lingerTimer.current = window.setTimeout(() => {
      setState('idle')
      setCustomInput('')
      setPendingAmount(0)
    }, HOVER_LINGER_MS)
  }

  const handlePresetClick = (dollars: number) => {
    setPendingAmount(dollars)
    setState('confirm')
  }

  const handleMoreClick = () => {
    setState('more')
    setCustomInput('')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '')
    setCustomInput(val)
  }

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const dollars = parseInt(customInput)
      if (dollars >= 1 && dollars <= 500) {
        setPendingAmount(dollars)
        setState('confirm')
      }
    }
    if (e.key === 'Escape') {
      setState('hover')
      setCustomInput('')
    }
  }

  const handleConfirm = () => {
    confirmAdd(pendingAmount)
  }

  const handleCancel = () => {
    setState('hover')
    setPendingAmount(0)
    setCustomInput('')
  }

  // Render the actions area content based on state
  const renderActionsContent = () => {
    switch (state) {
      case 'hover':
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 0,
            whiteSpace: 'nowrap',
            paddingLeft: 4,
            paddingRight: 1.5,
          }}>
            <button className="credit-btn" onClick={() => handlePresetClick(5)} style={presetBtnStyle}>
              ADD $5
            </button>
            <div style={dividerStyle} />
            <button className="credit-btn" onClick={() => handlePresetClick(10)} style={presetBtnStyle}>
              $10
            </button>
            <div style={dividerStyle} />
            <button className="credit-btn" onClick={handleMoreClick} style={{ ...presetBtnStyle, letterSpacing: 2 }}>
              ···
            </button>
          </div>
        )

      case 'more':
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 0,
            whiteSpace: 'nowrap',
            paddingLeft: 4,
            paddingRight: 1.5,
          }}>
            <div className="credit-input-wrap" style={{
              display: 'flex',
              alignItems: 'center',
              background: '#f5f5f5',
              borderRadius: 4,
              padding: '4px 6px',
              width: 70,
              flexShrink: 0,
            }}>
              <span style={{ color: 'var(--rosetta-fg-muted)', fontSize: 12, fontWeight: 500, marginRight: 2 }}>$</span>
              <input
                ref={inputRef}
                className="credit-input"
                type="text"
                inputMode="numeric"
                value={customInput}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                onFocus={() => { inputFocused.current = true }}
                onBlur={() => { inputFocused.current = false }}
                placeholder="|"
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: 12,
                  fontWeight: 500,
                  fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
                  color: '#1D1D1F',
                  width: '100%',
                  caretColor: 'var(--rosetta-fg-muted)',
                }}
              />
            </div>
            <button className="credit-icon-btn" onClick={onBlackConfetti} style={iconBtnStyle}>
              <img src="/assets/Adjust Glyph.svg" alt="Settings" width={16} height={16} />
            </button>
            <div style={dividerStyle} />
            <button className="credit-icon-btn" onClick={handleCancel} style={iconBtnStyle}>
              <CrossIcon />
            </button>
          </div>
        )

      case 'confirm':
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 0,
            whiteSpace: 'nowrap',
            paddingLeft: 4,
            paddingRight: 1.5,
          }}>
            <button className="credit-btn" onClick={handleConfirm} style={{
              ...presetBtnStyle,
              letterSpacing: '0.04em',
            }}>
              CONFIRM ${pendingAmount}
            </button>
            <div style={dividerStyle} />
            <button className="credit-icon-btn" onClick={handleCancel} style={iconBtnStyle}>
              <CrossIcon />
            </button>
          </div>
        )

      case 'complete':
        return (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            whiteSpace: 'nowrap',
            padding: '0 11px',
            width: '100%',
          }}>
            <span style={{
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: '0.04em',
              color: '#1D1D1F',
              position: 'relative',
              zIndex: 2,
            }}>
              ADDED
            </span>
          </div>
        )

      default:
        return null
    }
  }

  const moduleContent = (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <style>{`
        @keyframes creditCursorBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .credit-input::placeholder {
          color: var(--rosetta-fg-muted);
          animation: creditCursorBlink 1s step-end infinite;
        }
        .credit-input:focus::placeholder {
          color: transparent;
          animation: none;
        }
        .credit-btn,
        .credit-icon-btn {
          transition: background 150ms ease-out;
          border-radius: 3px;
        }
        .credit-btn:hover,
        .credit-icon-btn:hover {
          background: var(--rosetta-bg-default) !important;
        }
        .credit-input-wrap {
          transition: background 150ms ease-out;
          height: 28px;
          border-radius: 3px;
        }
        .credit-input-wrap:hover {
          background: #ebebeb !important;
        }
      `}</style>
      {/* Main container with border */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        background: state === 'complete'
          ? (completeFading ? '#fff' : '#D9EAD2')
          : isExpanded ? '#fff' : 'transparent',
        borderRadius: 6,
        border: '1px solid rgba(0,0,0,0.08)',
        overflow: 'hidden',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 500ms ease',
      }}>
        {/* Actions area (expandable) */}
        <div
          style={{
            width: actionsWidth,
            overflow: 'hidden',
            transition: `width ${EXPAND_MS}ms ease-out`,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            ref={measuredRef}
            style={{
              opacity: contentOpacity,
              transition: `opacity ${CROSSFADE_MS}ms ease-out`,
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {isExpanded && renderActionsContent()}
          </div>
        </div>

        {/* Divider between actions and pill */}
        {isExpanded && (
          <div style={{
            width: 1,
            height: 16,
            background: 'rgba(0,0,0,0.1)',
            flexShrink: 0,
            opacity: contentOpacity,
            transition: `opacity ${CROSSFADE_MS}ms ease-out`,
            position: 'relative',
            zIndex: 2,
          }} />
        )}

        {/* Credit pill (always visible) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 12px',
          position: 'relative',
          zIndex: 2,
          borderRadius: isExpanded ? '0 5px 5px 0' : 6,
          background: state === 'complete'
            ? (completeFading ? 'transparent' : 'rgba(217,234,210,0.4)')
            : isExpanded ? '#fff' : 'transparent',
          transition: 'background 500ms ease',
        }}>
          <CreditIcon />
          <SlotCounter value={credits} />
        </div>
      </div>
    </div>
  )

  if (!portalTarget) return null
  return createPortal(moduleContent, portalTarget)
}

const presetBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '0 7px',
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 12,
  fontWeight: 500,
  fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
  color: '#1D1D1F',
  whiteSpace: 'nowrap',
}

const iconBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '0 7px',
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const dividerStyle: React.CSSProperties = {
  width: 1,
  height: 16,
  background: 'rgba(0,0,0,0.1)',
  flexShrink: 0,
  margin: '0 1.5px',
}

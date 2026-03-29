import React, { useState, useEffect, useRef } from 'react'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface PromptPillProps {
  prompt: string
  isVisible: boolean
  /** When true, generation is done — pill shows "Ask a follow-up" and becomes tappable */
  isComplete?: boolean
  onFollowUp?: () => void
}

export default function PromptPill({ prompt, isVisible, isComplete = false, onFollowUp }: PromptPillProps) {
  const [mounted, setMounted] = useState(false)
  const [show, setShow] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  const shouldShow = isVisible || isComplete

  useEffect(() => {
    if (shouldShow && prompt) {
      setMounted(true)
      requestAnimationFrame(() => requestAnimationFrame(() => setShow(true)))
    } else {
      setShow(false)
      timeoutRef.current = setTimeout(() => setMounted(false), 350)
    }
    return () => clearTimeout(timeoutRef.current)
  }, [shouldShow, prompt])

  if (!mounted) return null

  const displayText = isComplete ? 'Ask a follow-up' : prompt
  const isClickable = isComplete && onFollowUp

  return (
    <div
      onClick={isClickable ? onFollowUp : undefined}
      style={{
        position: 'fixed',
        bottom: 20,
        left: '50%',
        transform: show ? 'translate(-50%, 0)' : 'translate(-50%, 16px)',
        opacity: show ? 1 : 0,
        transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease',
        zIndex: 99998,
        pointerEvents: isClickable ? 'auto' : 'none',
        cursor: isClickable ? 'pointer' : 'default',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: '#0E0E0E',
        color: '#FFFFFF',
        borderRadius: 24,
        padding: '10px 20px',
        maxWidth: 400,
        boxShadow: '0px 8px 32px rgba(0,0,0,0.18), 0px 2px 8px rgba(0,0,0,0.1)',
        transition: 'transform 0.2s ease',
      }}
        onMouseEnter={(e) => { if (isClickable) (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = '' }}
      >
        <span style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: isComplete ? '#666' : '#FFFFFF',
          flexShrink: 0,
          animation: isComplete ? 'none' : 'prompt-pill-pulse 1.2s ease-in-out infinite',
          transition: 'background 0.3s ease',
        }} />
        <span style={{
          fontFamily: CLARKSON,
          fontSize: 13,
          fontWeight: 500,
          lineHeight: '18px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {displayText}
        </span>
      </div>
    </div>
  )
}

// Inject pulse keyframes once
if (typeof document !== 'undefined' && !document.getElementById('prompt-pill-style')) {
  const style = document.createElement('style')
  style.id = 'prompt-pill-style'
  style.textContent = `@keyframes prompt-pill-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }`
  document.head.appendChild(style)
}

import React, { useState, useEffect, useRef } from 'react'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface PromptPillProps {
  prompt: string
  isVisible: boolean
}

export default function PromptPill({ prompt, isVisible }: PromptPillProps) {
  const [mounted, setMounted] = useState(false)
  const [show, setShow] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    if (isVisible && prompt) {
      setMounted(true)
      requestAnimationFrame(() => requestAnimationFrame(() => setShow(true)))
    } else {
      setShow(false)
      timeoutRef.current = setTimeout(() => setMounted(false), 350)
    }
    return () => clearTimeout(timeoutRef.current)
  }, [isVisible, prompt])

  if (!mounted) return null

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      left: '50%',
      transform: show ? 'translate(-50%, 0)' : 'translate(-50%, 16px)',
      opacity: show ? 1 : 0,
      transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease',
      zIndex: 99998,
      pointerEvents: 'none',
    }}>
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
      }}>
        <span style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: '#FFFFFF',
          flexShrink: 0,
          animation: 'prompt-pill-pulse 1.2s ease-in-out infinite',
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
          {prompt}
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

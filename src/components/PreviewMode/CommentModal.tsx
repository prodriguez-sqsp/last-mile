import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PlusIcon } from '../GenerateSectionDivider/icons'
import { ELEMENT_INTERACTION_MSG } from '../../utils/iframeElementInteraction'
import type { CommentTarget } from './types'

interface CommentModalProps {
  target: CommentTarget
  // Live element rect in viewport coords (updated by rAF in parent so the
  // modal stays anchored if the iframe scrolls). null = element disappeared,
  // dismiss the modal.
  rect: { top: number; left: number; width: number; height: number } | null
  onSubmit: (comment: string) => void
  onCancel: () => void
  // Iframe ref so we can listen for clicks INSIDE the iframe and treat
  // them as "click outside the modal" → dismiss. The host-document
  // mousedown listener doesn't catch clicks inside iframes.
  iframe: HTMLIFrameElement | null
  // Pre-fill text — used when re-opening the modal to edit an existing
  // annotation. Empty for fresh annotations.
  initialText?: string
}

// Per Figma node 61:4455 — pill modal anchored below the targeted element.
const MODAL_WIDTH = 332
const MODAL_HEIGHT = 54
const ANCHOR_OFFSET = 8
const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

export default function CommentModal({ target, rect, onSubmit, onCancel, iframe, initialText = '' }: CommentModalProps) {
  const [text, setText] = useState(initialText)
  const [plusHovered, setPlusHovered] = useState(false)
  const [checkHovered, setCheckHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Click-outside dismiss — host document path. Catches clicks on the
  // canvas chrome, hero, page background, etc.
  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      const node = ref.current
      if (!node) return
      if (e.target instanceof Node && node.contains(e.target)) return
      onCancel()
    }
    document.addEventListener('mousedown', onMouseDown, true)
    return () => document.removeEventListener('mousedown', onMouseDown, true)
  }, [onCancel])

  // Click-outside dismiss — iframe path. Listen for the iframe-side
  // mousedown postMessage emitted by IFRAME_ELEMENT_INTERACTION on every
  // click inside the section. PostMessage is the reliable cross-iframe
  // channel — attaching listeners to iframe.contentDocument from the
  // host can race with srcDoc reloads / contentDocument identity
  // changes across browsers.
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (!e.data || e.data.type !== ELEMENT_INTERACTION_MSG.IFRAME_MOUSEDOWN) return
      if (iframe && e.source !== iframe.contentWindow) return
      onCancel()
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [iframe, onCancel])

  if (!rect) return null

  // Anchor: centered horizontally on the element, ANCHOR_OFFSET below it.
  // Clamp to viewport with 16px margin.
  const cx = rect.left + rect.width / 2
  let modalLeft = cx - MODAL_WIDTH / 2
  modalLeft = Math.max(16, Math.min(modalLeft, window.innerWidth - MODAL_WIDTH - 16))
  const modalTop = rect.top + rect.height + ANCHOR_OFFSET

  const handleSubmit = () => {
    const trimmed = text.trim()
    if (!trimmed) {
      onCancel()
      return
    }
    onSubmit(trimmed)
  }

  const node = (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        top: modalTop,
        left: modalLeft,
        width: MODAL_WIDTH,
        height: MODAL_HEIGHT,
        zIndex: 90,
        background: '#FAFAFA',
        borderRadius: 62,
        // Per Figma node 61:4455 — multi-layer drop shadow.
        boxShadow:
          '0px 9px 20px 0px rgba(0,0,0,0.05), 0px 36px 36px 0px rgba(0,0,0,0.04), 0px 82px 49px 0px rgba(0,0,0,0.02), 0px 145px 58px 0px rgba(0,0,0,0.01), 0px 227px 64px 0px rgba(0,0,0,0)',
        border: '1px solid rgba(14,14,14,0.06)',
        overflow: 'visible',
      }}
    >
      {/* Plus button — same circle-hover treatment as PillChrome's
          attach button: transparent default with scale(0.9), light-gray
          tint and scale(1.048) on hover, 250ms cubic-bezier. */}
      <button
        type="button"
        onMouseEnter={() => setPlusHovered(true)}
        onMouseLeave={() => setPlusHovered(false)}
        aria-label="Comment options"
        style={{
          position: 'absolute',
          left: 6,
          top: 5,
          width: 44,
          height: 44,
          borderRadius: 44,
          border: 'none',
          background: plusHovered ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#0E0E0E',
          padding: 0,
          cursor: 'pointer',
          transform: plusHovered ? 'scale(1.048)' : 'scale(0.9)',
          transition:
            'background 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div style={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 12, height: 12 }}>
            <PlusIcon />
          </div>
        </div>
      </button>

      {/* Input — placeholder "What should change" per Figma 61:4456. */}
      <input
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            handleSubmit()
          }
          if (e.key === 'Escape') {
            e.preventDefault()
            onCancel()
          }
        }}
        placeholder="What should change"
        style={{
          position: 'absolute',
          left: 61,
          right: 56,
          top: 17,
          height: 20,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontFamily: CLARKSON,
          fontWeight: 400,
          fontSize: 14.5,
          letterSpacing: '-0.25px',
          lineHeight: 1.36,
          color: '#0E0E0E',
          padding: 0,
        }}
        title={`Comment on ${target.label}`}
      />

      {/* Submit checkmark — same circle-hover treatment as the plus
          button: 44×44 round, transparent default, gray tint + scale on
          hover. Inner 12×10.8 icon per Figma 61:4465. */}
      <button
        type="button"
        onClick={handleSubmit}
        onMouseEnter={() => setCheckHovered(true)}
        onMouseLeave={() => setCheckHovered(false)}
        aria-label={`Add comment on ${target.label}`}
        style={{
          position: 'absolute',
          right: 6,
          top: 5,
          width: 44,
          height: 44,
          borderRadius: 44,
          border: 'none',
          background: checkHovered ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0)',
          color: text.trim().length > 0 ? '#0E0E0E' : '#767676',
          cursor: text.trim().length > 0 ? 'pointer' : 'default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          transform: checkHovered ? 'scale(1.048)' : 'scale(0.9)',
          transition:
            'background 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), color 160ms ease',
        }}
      >
        <CheckIcon />
      </button>
    </div>
  )

  return createPortal(node, document.body)
}

function CheckIcon() {
  return (
    <svg width="12" height="10.836" viewBox="0 0 12 11" fill="none" aria-hidden style={{ display: 'block' }}>
      <path d="M1 5.5L4.5 9L11 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

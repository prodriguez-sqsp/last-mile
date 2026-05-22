// Chat input field — empty-state variant per Figma node 6009:14274.
// Two visual zones: the text area (with placeholder + cursor) on top, and
// an action row below (image attach on the left, send button on the right).
//
// Uses a real <textarea> so typing/keyboard work, but the Figma's
// "blinking cursor before placeholder" detail is preserved when empty.

import React, { useRef, useState, useCallback, useEffect } from 'react'
import { ImageGlyphIcon, ArrowUpGlyphIcon } from './icons'

interface ChatInputProps {
  value: string
  onChange: (next: string) => void
  onSubmit: (text: string) => void
  onAttachClick?: () => void
  placeholder?: string
}

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  onAttachClick,
  placeholder = 'Ask Beacon',
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [focused, setFocused] = useState(false)
  const isEmpty = value.length === 0
  const canSubmit = value.trim().length > 0

  // Auto-grow up to ~75px (Figma's max input height).
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 75)}px`
  }, [value])

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return
    onSubmit(value.trim())
  }, [canSubmit, onSubmit, value])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div
      onClick={() => textareaRef.current?.focus()}
      className="beacon-chat-input"
      data-focused={focused ? 'true' : 'false'}
      style={{
        // Two-layer background: the inner inset paints the input surface
        // (clipped to the padding box, so it stops 1.5px shy of the edge),
        // and a conic gradient paints the outer 1.5px ring (clipped to the
        // border box). The 1.5px transparent border carves out the ring
        // gap between them. The conic angle is animated via the
        // `--beacon-ring-angle` custom property so the ring "rotates".
        background:
          'linear-gradient(var(--rosetta-bg-inset), var(--rosetta-bg-inset)) padding-box, ' +
          'conic-gradient(from var(--beacon-ring-angle, 0deg), ' +
            '#67B2DA 0deg, #A8DCC0 90deg, #DCEE9F 180deg, #67B2DA 270deg, #67B2DA 360deg) border-box',
        border: '2px solid transparent',
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        minHeight: 120,
        padding: 6,
        borderRadius: 11,
        width: '100%',
        position: 'relative',
        cursor: 'text',
      }}
    >
      {/* Text area */}
      <div
        style={{
          flex: '1 0 0',
          display: 'flex',
          alignItems: 'flex-start',
          padding: 6,
          minHeight: 0,
          position: 'relative',
        }}
      >
        {/* Empty-state cursor + placeholder rendered as visual sugar */}
        {isEmpty && !focused && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              inset: 6,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0,
              pointerEvents: 'none',
              fontFamily: 'Clarkson, "Inter", sans-serif',
              fontSize: 14,
              lineHeight: 1.4,
            }}
          >
            <span
              style={{
                color: '#0E0E0E',
                animation: 'beacon-cursor-blink 1s step-end infinite',
                width: 4,
                display: 'inline-block',
              }}
            >
              |
            </span>
            <span style={{ color: '#B7B7B7' }}>{placeholder}</span>
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={focused ? placeholder : ''}
          rows={1}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            resize: 'none',
            fontFamily: 'Clarkson, "Inter", sans-serif',
            fontSize: 14,
            lineHeight: 1.4,
            color: '#0E0E0E',
            padding: 0,
            margin: 0,
            maxHeight: 75,
            overflow: 'auto',
            // Match the Figma's caret position with a tiny inset so when the
            // user actually types, characters align with the visual placeholder.
            paddingLeft: 0,
          }}
        />
      </div>

      {/* Action row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 27,
          width: '100%',
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onAttachClick?.()
          }}
          aria-label="Attach image"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 27,
            height: 27,
            borderRadius: 6,
            border: 'none',
            background: 'transparent',
            color: '#0E0E0E',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.04)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent'
          }}
        >
          <ImageGlyphIcon size={14} />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handleSubmit()
          }}
          aria-label="Send message"
          disabled={!canSubmit}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 27,
            height: 27,
            borderRadius: 6,
            border: 'none',
            background: canSubmit ? '#0E0E0E' : 'transparent',
            color: canSubmit ? '#FFFFFF' : '#B7B7B7',
            cursor: canSubmit ? 'pointer' : 'default',
            transition: 'background 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <ArrowUpGlyphIcon size={12} color={canSubmit ? '#FFFFFF' : '#B7B7B7'} />
        </button>
      </div>

      <style>{`
        @keyframes beacon-cursor-blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }

        /* Register the angle as a real <angle> custom property so the conic
           gradient can interpolate smoothly on the GPU instead of stepping.
           Without @property, browsers can't animate inside background-image
           and the ring would just sit static. */
        @property --beacon-ring-angle {
          syntax: '<angle>';
          inherits: false;
          initial-value: 0deg;
        }

        .beacon-chat-input {
          animation: beacon-ring-rotate 4s linear infinite;
        }

        @keyframes beacon-ring-rotate {
          to { --beacon-ring-angle: 360deg; }
        }

        /* Focus state — swap the conic for a solid cyan ring and stop the
           animation so the input reads as locked-in / actively receiving
           input rather than ambient. */
        .beacon-chat-input[data-focused='true'] {
          animation: none;
          background:
            linear-gradient(var(--rosetta-bg-inset), var(--rosetta-bg-inset)) padding-box,
            #67B2DA border-box !important;
        }

        @media (prefers-reduced-motion: reduce) {
          .beacon-chat-input {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}

import React, { useState } from 'react'
import { PlusIcon } from './icons'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface AddSectionButtonProps {
  /** Click handler — opens the section-picker dropdown. App.tsx still
   *  owns the picker state; this just forwards the event so the parent
   *  can position the dropdown at the click point. */
  onClick: (e: React.MouseEvent) => void
}

/**
 * The "Add Section" alternate-entry button. Per Q2 lock-in: this is the
 * **section picker** entry, distinct from the AI icon (chat entry) and
 * distinct from the chat pill's `+` button (external context attach).
 *
 * Verbatim port of vendor's left-side button (vendor index.js:2147-2192).
 * 40-tall white pill with a subtle hover shade overlay and a 12px
 * uppercase label.
 */
export default function AddSectionButton({ onClick }: AddSectionButtonProps) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick(e)
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        height: 40,
        borderRadius: 11,
        background: '#FAFAFA',
        border: '1px solid #E7E7E7',
        boxShadow:
          '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)',
        cursor: 'pointer',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 3,
          borderRadius: 8,
          background: 'rgba(0,0,0,0.05)',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.15s ease',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'relative',
          width: 14,
          height: 14,
          marginRight: 10,
          color: '#0E0E0E',
        }}
      >
        <PlusIcon />
      </div>
      <span
        style={{
          position: 'relative',
          fontFamily: CLARKSON,
          fontWeight: 600,
          fontSize: 12,
          lineHeight: '22px',
          letterSpacing: 0.5,
          textTransform: 'uppercase',
          color: '#0E0E0E',
          whiteSpace: 'nowrap',
        }}
      >
        Add Section
      </span>
    </button>
  )
}

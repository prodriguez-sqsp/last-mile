// Smart-suggestion chip — pill with a sparkles glyph + caption.
// Mirrors Figma node I9352:173984;7741:58110 (Sparks / Empty State).

import React from 'react'
import { SparklesGlyphIcon } from './icons'

interface SuggestionChipProps {
  label: string
  /** Used to subtly vary the gradient angle, matching Figma. */
  angle?: number
  onClick?: () => void
}

export default function SuggestionChip({ label, angle = 17, onClick }: SuggestionChipProps) {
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
        gap: 6,
        height: 34,
        paddingLeft: 6,
        paddingRight: 16,
        paddingTop: 6,
        paddingBottom: 6,
        borderRadius: 100,
        border: 'none',
        background: `linear-gradient(${angle}deg, rgba(136, 188, 216, ${hover ? 0.45 : 0.3}) 0%, rgba(243, 255, 193, ${hover ? 0.45 : 0.3}) 95.225%)`,
        color: '#0E0E0E',
        fontFamily: 'Clarkson, "Inter", sans-serif',
        fontSize: 12,
        fontWeight: 500,
        lineHeight: 1.4,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'background 200ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <span
        style={{
          width: 22,
          height: 22,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#0E0E0E',
          flexShrink: 0,
        }}
      >
        <SparklesGlyphIcon size={14} />
      </span>
      <span>{label}</span>
    </button>
  )
}

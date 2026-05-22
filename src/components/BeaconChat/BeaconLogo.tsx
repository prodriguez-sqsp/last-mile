// "Beacon[AI]" wordmark — pure typography + a small chiclet badge.
// Mirrors Figma node I9352:173984;7741:58106 (Logo / Beacon Animated)
// MINUS the blurred blue→yellow gradient sweep that originally sat
// behind the wordmark. The sweep read as a stray colored smudge in
// the static state (it was meant to animate across); dropped per UX
// feedback. Re-introduce if/when the sweep animation lands.

import React from 'react'

export default function BeaconLogo() {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        whiteSpace: 'nowrap',
        position: 'relative',
      }}
    >
      <span
        style={{
          fontFamily: 'Clarkson, "Inter", sans-serif',
          fontWeight: 500,
          fontSize: 14,
          lineHeight: '22px',
          color: '#0E0E0E',
          position: 'relative',
        }}
      >
        Beacon
      </span>
      <span
        aria-hidden
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '2.75px 3px 3px 3.5px',
          border: '1.3px solid #0E0E0E',
          borderRadius: 4,
          fontFamily: 'Clarkson, "Inter", sans-serif',
          fontWeight: 600,
          fontSize: 9,
          lineHeight: 1,
          letterSpacing: 0,
          textTransform: 'uppercase',
          color: '#0E0E0E',
          position: 'relative',
        }}
      >
        AI
      </span>
    </div>
  )
}

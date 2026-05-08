import React from 'react'

/**
 * SVG icon primitives for GenerateSectionDivider.
 *
 * Ports `qr` (ArrowUpGlyphIcon) and `Pt` (BeaconBgIcon) from vendor's
 * AddSectionDivider (vendor lines 1870-1934). Inlined locally so the
 * Generate Section XP no longer depends on vendor's chat-input subtree.
 *
 * `PlusIcon` and `AppStoreGlyph` are simple shapes — defined inline here
 * instead of pulling vendor's `PlusIcon` export, to keep this directory
 * self-contained.
 */

type SVGProps = React.SVGProps<SVGSVGElement>

/** Arrow-up glyph used inside the chat-pill's submit button.
 *  Verbatim from vendor's `qr` function (index.js:1870). */
export function ArrowUpGlyph(props: SVGProps) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 10 12.634"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      preserveAspectRatio="none"
      style={{ display: 'block' }}
      {...props}
    >
      <path
        d="M5.75 2.86303L10 7.09719V4.97982L5.00155 0L0 4.98063V7.09752L4.25 2.8653L4.25 12.6339H5.75L5.75 2.86303Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** 49×49 four-layer radial-gradient halo behind the AI icon and the
 *  chat-pill's submit button. Verbatim from vendor's `Pt` function
 *  (index.js:1893). */
export function BeaconBgIcon(props: SVGProps) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 49.2049 49.2049"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      style={{ display: 'block' }}
      {...props}
    >
      <g>
        <path
          d="M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z"
          fill="#081939"
        />
        <path
          d="M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z"
          fill="url(#beacon-grad-0)"
          fillOpacity="0.9"
        />
        <path
          d="M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z"
          fill="url(#beacon-grad-1)"
          fillOpacity="0.85"
        />
        <path
          d="M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z"
          fill="url(#beacon-grad-2)"
          fillOpacity="0.8"
        />
        <path
          d="M49.2049 24.6025C49.2049 38.19 38.19 49.2049 24.6025 49.2049C11.0149 49.2049 0 38.19 0 24.6025C0 11.0149 11.0149 0 24.6025 0C38.19 0 49.2049 11.0149 49.2049 24.6025Z"
          fill="url(#beacon-grad-3)"
          fillOpacity="0.88"
        />
      </g>
      <defs>
        <radialGradient
          id="beacon-grad-0"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(16.5958 8.07961) rotate(63.1327) scale(18.5222 21.9723)"
        >
          <stop stopColor="#7D7194" />
          <stop offset="1" stopColor="#7D7194" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="beacon-grad-1"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(47.8949 16.6687) rotate(161.19) scale(24.6066)"
        >
          <stop stopColor="#4A8F9F" />
          <stop offset="1" stopColor="#4A8F9F" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="beacon-grad-2"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(32.7549 47.895) rotate(-108.939) scale(15.6987)"
        >
          <stop stopColor="#5C4763" />
          <stop offset="1" stopColor="#5C4763" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="beacon-grad-3"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(-2.18364 33.4828) rotate(-18.3418) scale(28.2198 39.2263)"
        >
          <stop stopColor="#3D3041" />
          <stop offset="1" stopColor="#3D3041" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

/** Rosetta Plus Glyph — verbatim from Figma node 1:3148 (the canonical
 *  "Plus" / "Add" glyph used in chips, status messages, and inline
 *  with text). Identical shape to vendor's `Rt` (index.js:393), just
 *  authored at the 12×12 native viewBox per the Figma source. Used by
 *  AddSectionButton AND the chat-pill's left attach button. */
export function PlusIcon(props: SVGProps) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      overflow="visible"
      preserveAspectRatio="none"
      style={{ display: 'block' }}
      {...props}
    >
      <path d="M5.25 5.25V0H6.75V5.25H12V6.75H6.75V12H5.25V6.75H0V5.25H5.25Z" fill="currentColor" />
    </svg>
  )
}

/** App Store glyph (2×2 rounded grid) for the chat-pill's left button —
 *  the placeholder for the future "attach external context" affordance.
 *  This is NOT the section picker entry (per Q2 lock-in). */
export function AppStoreGlyph(props: SVGProps) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect x="0" y="0" width="6" height="6" rx="1.25" fill="currentColor" />
      <rect x="8" y="0" width="6" height="6" rx="1.25" fill="currentColor" />
      <rect x="0" y="8" width="6" height="6" rx="1.25" fill="currentColor" />
      <rect x="8" y="8" width="6" height="6" rx="1.25" fill="currentColor" />
    </svg>
  )
}

// Icons for the Beacon chat panel — extracted directly from the Figma file
// (Beacon Library ∙ Embedded Chat, node 9352:173982). All paths are pixel-
// perfect copies and use `currentColor` so they inherit their button's color.

import React from 'react'

interface IconProps {
  size?: number
}

// Message Plus — chat bubble with a "+" notch in the upper-right corner.
// Source: imgIcon3 / Figma node I9352:173983;6605:11524 (20x17).
export function MessagePlusIcon({ size = 22 }: IconProps) {
  const w = size
  const h = (size * 17) / 20
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 20 17"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M17 6H15V2H2V14.1719L4.17188 12H9V14H5L2 17H0V0H17V6ZM17 12H20V14H17V17H15V14H12V12H15V9H17V12Z"
        fill="currentColor"
      />
    </svg>
  )
}

// History — clock-with-arrow glyph. Source: imgIcon4 / Figma node
// I9352:173983;6605:11528 (17.5x17).
export function HistoryIcon({ size = 22 }: IconProps) {
  const w = (size * 17.5) / 17
  const h = size
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 17.5 17"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M9 0C13.6944 2.052e-07 17.5 3.80558 17.5 8.5C17.5 13.1944 13.6944 17 9 17C4.64391 17 1.05354 13.7231 0.558594 9.5H2.57617C3.05718 12.6151 5.75021 15 9 15C12.5899 15 15.5 12.0898 15.5 8.5C15.5 4.91015 12.5899 2 9 2C6.49231 2 4.31646 3.42016 3.23242 5.5H7L5 7.5L0 7.50098V2.5L2.00098 0.5V3.6748C3.53451 1.45461 6.0975 -1.26872e-07 9 0ZM9.5 8.58594L12.207 11.293L10.793 12.707L7.5 9.41406V4.5H9.5V8.58594Z"
        fill="currentColor"
      />
    </svg>
  )
}

// Cross — Rosetta cross glyph. Mirrors the canonical X already used in
// CreditModule/index.tsx (and consistent with AddressBarDropdown's
// "Rosetta Cross Small"): 14×14 viewBox, 1.5px stroke, rounded caps,
// currentColor. Scales by `size`.
export function CrossIcon({ size = 22 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Image glyph — picture frame with a mountain motif. Used inside the
// input field's bottom action row. Source: imgIcon2 / Figma node
// I6605:12980;4611:51645;13425:138 (14x11).
export function ImageGlyphIcon({ size = 14 }: IconProps) {
  return (
    <svg
      width={size}
      height={(size * 11) / 14}
      viewBox="0 0 14 11"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M14 11H0V0H14V11ZM2.40527 9.5H9.93945L6.02148 5.58203L2.40527 9.5ZM1.5 8.26953L4.97949 4.5H7.06055L12.0605 9.5H12.5V1.5H1.5V8.26953ZM10 3C10.5523 3 11 3.44772 11 4C11 4.55228 10.5523 5 10 5C9.44772 5 9 4.55228 9 4C9 3.44772 9.44772 3 10 3Z"
        fill="currentColor"
      />
    </svg>
  )
}

// Up-arrow glyph. Source: imgIcon / Figma node
// I4611:51634-8124:605 (10x12.6339).
export function ArrowUpGlyphIcon({
  size = 12.634,
  color = 'currentColor',
}: IconProps & { color?: string }) {
  const h = size
  const w = (size * 10) / 12.6339
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 10 12.6339"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M5.75 2.86303L10 7.09719V4.97982L5.00155 0L0 4.98063V7.09752L4.25 2.8653L4.25 12.6339H5.75L5.75 2.86303Z"
        fill={color}
      />
    </svg>
  )
}

// Sparkles glyph — two stars (one large, one small). Source: imgIcon5 /
// Figma node I9352:173984;7741:58110;4409:30649;8124:637 (14x14).
export function SparklesGlyphIcon({ size = 14 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.77192 0H8.14926L6.95357 3.0317L4 4.19657V5.88086L6.95357 7.04573L8.11872 10H9.80246L10.9676 7.04573L14 5.84977V4.22766L10.9676 3.0317L9.77192 0ZM9.81123 4.18807L8.96059 2.03125L8.10995 4.18807L5.95312 5.03871L8.10995 5.88935L8.96059 8.04618L9.81123 5.88935L11.9681 5.03871L9.81123 4.18807Z"
        fill="currentColor"
      />
      <path
        d="M2.72248 8L1.98716 9.98716L0 10.7225V11.2775L1.98716 12.0128L2.72248 14H3.27753L4.01284 12.0128L6 11.2775V10.7225L4.01284 9.98716L3.27753 8H2.72248Z"
        fill="currentColor"
      />
    </svg>
  )
}

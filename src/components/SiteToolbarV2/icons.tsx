import React from 'react'

/**
 * Toolbar icon primitives — exact paths exported from the Figma frame
 * (Beacon Library ∙ Embedded Chat → Top Bar / Website, node 9352:173975).
 *
 * Each icon defaults to `currentColor` so callers can theme via CSS color.
 * Sizes match the Figma layer dimensions.
 */

export function UndoIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 15) / 18.41}
      viewBox="0 0 18.4102 15"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M3.82838 4L7.82838 0H4.99995L0 4.99995L5.00005 10H7.82847L3.82847 6H12.9102C14.8432 6 16.4102 7.567 16.4102 9.5C16.4102 11.433 14.8432 13 12.9102 13H9.41016V15H12.9102C15.9477 15 18.4102 12.5376 18.4102 9.5C18.4102 6.46243 15.9477 4 12.9102 4H3.82838Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function RedoIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 15) / 18.41}
      viewBox="0 0 18.4102 15"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M14.5818 4L10.5818 0H13.4102L18.4102 4.99995L13.4101 10H10.5817L14.5817 6H5.5C3.567 6 2 7.567 2 9.5C2 11.433 3.567 13 5.5 13H9V15H5.5C2.46243 15 0 12.5376 0 9.5C0 6.46243 2.46243 4 5.5 4H14.5818Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function DesktopIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 17) / 18}
      viewBox="0 0 18 17"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 0H18V13H10V15H13V17H5V15H8V13H0V0ZM2 2V11H16V2H2Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function MobileIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 20) / 12}
      viewBox="0 0 12 20"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path d="M9 15H3V17H9V15Z" fill="currentColor" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 0H3C1.34315 0 0 1.34315 0 3V17C0 18.6569 1.34315 20 3 20H9C10.6569 20 12 18.6569 12 17V3C12 1.34315 10.6569 0 9 0ZM2 3C2 2.44772 2.44772 2 3 2H9C9.55228 2 10 2.44772 10 3V17C10 17.5523 9.55228 18 9 18H3C2.44772 18 2 17.5523 2 17V3Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function PreviewIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 18) / 16}
      viewBox="0 0 16.0001 18"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d="M2.00001 18H0V0L2.00001 8.74231e-08L16.0001 8.5V10.5L2.00001 18ZM2.00001 2.33984V15.7314L13.7178 9.4541L2.00001 2.33984Z"
        fill="currentColor"
      />
    </svg>
  )
}

/**
 * Stop glyph — paired with `PreviewIcon` to indicate the editor is in
 * Site Run Mode. A filled square at the same optical weight as the
 * play triangle so the toggle reads as a single in-place swap.
 */
export function StopIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <rect x="1" y="1" width="12" height="12" rx="1.5" fill="currentColor" />
    </svg>
  )
}

export function StyleIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20.682 20.682"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.8713 0.810659C18.7904 -0.270222 17.038 -0.270218 15.9571 0.810661L12.4142 4.35355L9.91421 1.85355L0 11.7678L8.91421 20.682L18.8284 10.7678L16.3284 8.26777L19.8713 4.72487C20.9522 3.64399 20.9522 1.89154 19.8713 0.810659ZM17.3713 2.22487C17.6712 1.92504 18.1573 1.92504 18.4571 2.22487C18.7569 2.52471 18.7569 3.01083 18.4571 3.31066L13.5 8.26777L16 10.7678L14.9142 11.8536L8.82842 5.76777L9.91421 4.68198L12.4142 7.18198L17.3713 2.22487ZM7.41421 7.18198L2.82843 11.7678L3.91422 12.8536L7.2071 9.56067L8.62132 10.9749L5.32843 14.2678L6.41422 15.3536L9.70711 12.0607L11.1213 13.4749L7.82843 16.7678L8.91421 17.8536L13.5 13.2678L7.41421 7.18198Z"
        fill="currentColor"
      />
    </svg>
  )
}

/**
 * AI dots glyph — three circles arranged in the canonical "AI" mark.
 * Path is a 1:1 export from the Figma `Icon / 22px / Black → AI` layer.
 * Uses `mixBlendMode: multiply` so the orb reads correctly on the white
 * toolbar background while still working over arbitrary canvases.
 */
export function AIGlyphIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 18.3226) / 20}
      viewBox="0 0 20 18.3226"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block', mixBlendMode: 'multiply' }}
    >
      <path
        d="M5.95566 0H5.94803C2.66302 0 0 2.66473 0 5.95184C0 9.23895 2.66302 11.9037 5.94803 11.9037H5.95566C9.24066 11.9037 11.9037 9.23895 11.9037 5.95184C11.9037 2.66473 9.24066 0 5.95566 0Z"
        fill="currentColor"
      />
      <path
        d="M6.00793 15.9194V15.9225C6.00793 17.248 7.08318 18.3226 8.40956 18.3226C9.73593 18.3226 10.8112 17.248 10.8112 15.9225V15.9194C10.8112 14.5939 9.73593 13.5193 8.40955 13.5193C7.08318 13.5193 6.00793 14.5939 6.00793 15.9194Z"
        fill="currentColor"
      />
      <path
        d="M20 11.4332V11.4284C20 9.35366 18.2936 7.67175 16.1887 7.67175C14.0838 7.67175 12.3775 9.35366 12.3775 11.4284V11.4332C12.3775 13.508 14.0838 15.1899 16.1887 15.1899C18.2936 15.1899 20 13.508 20 11.4332Z"
        fill="currentColor"
      />
    </svg>
  )
}

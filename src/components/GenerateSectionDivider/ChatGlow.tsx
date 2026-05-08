import React from 'react'

interface ChatGlowProps {
  /** Match the inner pill's border-radius so the glow ring follows the
   *  pill's silhouette. Vendor uses 25 when the pill is multi-line
   *  (height > 54), otherwise 34. */
  borderRadius: number
}

/**
 * The animated halo that sits *behind* the chat pill — a slowly rotating
 * conic-gradient ring with two blurred orbs orbiting in opposite phases.
 *
 * Verbatim port of vendor's chat-glow-border + chat-glow-orb / -orb-2
 * (vendor index.js:2395-2404). All three animations (gsd-chat-rotate-bg,
 * gsd-chat-glow-orbit) are defined in keyframes.ts and assumed to be
 * injected at the parent component's <style> tag once.
 *
 * Stays running through every chat state — `closed` → `opening` → `open`
 * → `collapsing` → `thinking` → `reopening` → `open-followup`. The glow
 * just fades when the pill is hidden (closed); it doesn't unmount.
 */
export default function ChatGlow({ borderRadius }: ChatGlowProps) {
  return (
    <div
      className="gsd-chat-glow-border"
      style={{
        position: 'absolute',
        inset: -1,
        borderRadius,
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <span className="gsd-chat-glow-orb" />
      <span className="gsd-chat-glow-orb-2" />
    </div>
  )
}

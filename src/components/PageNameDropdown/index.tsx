import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { SitePageId } from '../../utils/sitePages'

// ── Page Name dropdown ───────────────────────────────────────────────────────
//
// Overlays the SiteToolbar's hardcoded "Adrienne / Page · Published" page
// button. The foundation's SiteToolbar paints that button at
// `position: absolute; left: 50%; top: 0; transform: translateX(-50%)` inside
// a 56px-tall header. We sit at the same coordinates inside a sibling
// container and replace the visual entirely — so swapping pages updates the
// text and the underlying static button stays hidden beneath.
//
// Click opens a menu listing all pages; choosing one calls onChange.

interface PageOption {
  id: SitePageId
  name: string
  subtitle: string
}

interface PageNameDropdownProps {
  activePageId: SitePageId
  options: readonly PageOption[]
  onChange: (id: SitePageId) => void
}

const FG_DEFAULT = 'var(--rosetta-fg-default)'
const FG_MUTED = 'var(--rosetta-fg-muted)'
const BG_BASE = 'var(--rosetta-bg-base)'
const BG_DEFAULT = 'var(--rosetta-bg-default)'
const BORDER = 'var(--rosetta-border-default)'

export default function PageNameDropdown({ activePageId, options, onChange }: PageNameDropdownProps) {
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const active = options.find((o) => o.id === activePageId) ?? options[0]

  useEffect(() => {
    if (!open) return
    // Outside-click dismiss is handled by the portaled backdrop's onClick;
    // the menu is rendered above the backdrop so item clicks reach their
    // handlers normally. Only ESC remains here.
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('keydown', onEsc)
    }
  }, [open])

  return (
    <div
      ref={wrapperRef}
      style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        height: 56,
        // Must clear the canvas-side affordances: Add Section divider sits
        // at zIndex 200 (App.tsx divider-0 wrapper) and the persistent orb
        // portal renders at body level. zIndex 10000 keeps the dropdown
        // menu above both.
        zIndex: 10000,
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'relative',
          background: BG_BASE,
          border: 'none',
          cursor: 'pointer',
          padding: '0 16px',
          borderRadius: 4,
          textAlign: 'center',
          height: 56,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {(hovered || open) && (
          <div
            style={{
              position: 'absolute',
              top: 8,
              bottom: 8,
              left: 0,
              right: 0,
              background: BG_DEFAULT,
              borderRadius: 4,
            }}
          />
        )}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: 0.25,
            color: FG_DEFAULT,
            lineHeight: '18px',
          }}
        >
          {active.name}
        </div>
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            fontSize: 12,
            fontWeight: 400,
            color: FG_MUTED,
            lineHeight: '16px',
          }}
        >
          {active.subtitle}
        </div>
      </button>

      {open && createPortal(
        <PageNameMenuPortal
          wrapperRef={wrapperRef}
          options={options}
          activePageId={activePageId}
          onSelect={(id) => {
            if (id !== activePageId) onChange(id)
            setOpen(false)
          }}
          onDismiss={() => setOpen(false)}
        />,
        document.body,
      )}
    </div>
  )
}

// Portaled backdrop + menu — rendered into document.body so the menu can
// stack above body-level overlays (e.g. the GSD orb at z-index 50, which is
// also portaled to body). The dropdown wrapper sits inside a parent stacking
// context capped at z-index 1, so a non-portaled menu would be visually
// dominated by the orb. The backdrop also catches hover events so canvas
// elements (Add Section orb, seam line) can't trigger while the dropdown is
// open.
function PageNameMenuPortal({
  wrapperRef,
  options,
  activePageId,
  onSelect,
  onDismiss,
}: {
  wrapperRef: React.RefObject<HTMLDivElement | null>
  options: readonly PageOption[]
  activePageId: SitePageId
  onSelect: (id: SitePageId) => void
  onDismiss: () => void
}) {
  // Position the menu under the wrapper button. Read the rect every render
  // so the menu re-anchors if the toolbar moves (window resize, scroll).
  const rect = wrapperRef.current?.getBoundingClientRect()
  const top = rect ? rect.bottom - 4 : 0
  const centerX = rect ? rect.left + rect.width / 2 : 0
  return (
    <>
      {/* Backdrop — captures click/hover so canvas elements can't activate
          while the dropdown is open. Closes on click. */}
      <div
        aria-hidden
        onClick={onDismiss}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'transparent',
          zIndex: 9998,
        }}
      />
      <div
        role="menu"
        style={{
          position: 'fixed',
          top,
          left: centerX,
          transform: 'translateX(-50%)',
          minWidth: 240,
          background: BG_BASE,
          border: `1px solid ${BORDER}`,
          borderRadius: 6,
          boxShadow: '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 8px 24px 0px rgba(0,0,0,0.12)',
          padding: 4,
          zIndex: 9999,
        }}
      >
        {options.map((opt) => (
          <PageMenuItem
            key={opt.id}
            option={opt}
            active={opt.id === activePageId}
            onSelect={() => onSelect(opt.id)}
          />
        ))}
      </div>
    </>
  )
}

function PageMenuItem({
  option,
  active,
  onSelect,
}: {
  option: PageOption
  active: boolean
  onSelect: () => void
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        width: '100%',
        textAlign: 'left',
        background: hovered ? BG_DEFAULT : 'transparent',
        border: 'none',
        borderRadius: 4,
        padding: '8px 12px',
        cursor: 'pointer',
        gap: 2,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
        <span
          style={{
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: 0.25,
            color: FG_DEFAULT,
            lineHeight: '18px',
          }}
        >
          {option.name}
        </span>
        {active && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={FG_DEFAULT} strokeWidth="2" style={{ marginLeft: 'auto' }} aria-hidden>
            <path d="M2.5 6.5l2.5 2.5 5-6" />
          </svg>
        )}
      </div>
      <span
        style={{
          fontSize: 12,
          fontWeight: 400,
          color: FG_MUTED,
          lineHeight: '16px',
        }}
      >
        {option.subtitle}
      </span>
    </button>
  )
}

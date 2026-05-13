import { useEffect, useRef, useState } from 'react'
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
    const onDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDown)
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
          padding: '0 11px',
          paddingRight: 28,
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
        <svg
          aria-hidden
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          style={{
            position: 'absolute',
            right: 10,
            top: '50%',
            transform: `translateY(-50%) rotate(${open ? 180 : 0}deg)`,
            transition: 'transform 160ms ease',
            color: FG_MUTED,
            zIndex: 1,
          }}
        >
          <path d="M2 4l3 3 3-3" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: 'absolute',
            top: 52,
            left: '50%',
            transform: 'translateX(-50%)',
            minWidth: 240,
            background: BG_BASE,
            border: `1px solid ${BORDER}`,
            borderRadius: 6,
            boxShadow: '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 8px 24px 0px rgba(0,0,0,0.12)',
            padding: 4,
            zIndex: 6,
          }}
        >
          {options.map((opt) => (
            <PageMenuItem
              key={opt.id}
              option={opt}
              active={opt.id === activePageId}
              onSelect={() => {
                if (opt.id !== activePageId) onChange(opt.id)
                setOpen(false)
              }}
            />
          ))}
        </div>
      )}
    </div>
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

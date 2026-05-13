import { useState, type ReactNode } from 'react'

// Figma 80:11376 ("Section Toolbar") — multi-action panel that replaces
// the single Edit Section FAB on a committed (inserted) generative
// section. One outer 8-radius white container with a soft drop shadow,
// housing four stacked actions:
//   - Edit Section          (80:11377)
//   - Ask follow up         (80:11378)
//   - Toolbox row of 4 36px tools  (80:11379-83)
//   - Remove                (80:11384, foreground/danger)
// Rosetta tokens used:
//   gray/100  #0E0E0E   foreground/default
//   gray/800  #E7E7E7   border/default
//   gray/base #FFFFFF   background/base
//   red/300   #C32D38   foreground/danger
// Typography: Clarkson Medium 12 / lineHeight 22 / letterSpacing 0.5 / uppercase.
// Drop shadow: matches the simpler EditSectionFab on non-generative sections
// (App.tsx) so the two affordances read as one family.
// Sticky-positioned via the existing .edit-section-fab-sticky pattern so it
// pins to the section's top-right and reveals on section hover.

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'
const FG_DEFAULT = '#0E0E0E'
const FG_DANGER = '#C32D38'
const BORDER_COLOR = '#E7E7E7'
const BORDER = `1px solid ${BORDER_COLOR}`
const SHADOW =
  '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)'

interface SectionToolbarProps {
  onEditSection: (e: React.MouseEvent) => void
  onAskFollowUp: (e: React.MouseEvent) => void
  onDuplicate: (e: React.MouseEvent) => void
  onLike: (e: React.MouseEvent) => void
  onMoveUp: (e: React.MouseEvent) => void
  onMoveDown: (e: React.MouseEvent) => void
  onRemove: (e: React.MouseEvent) => void
}

export default function SectionToolbar({
  onEditSection,
  onAskFollowUp,
  onDuplicate,
  onLike,
  onMoveUp,
  onMoveDown,
  onRemove,
}: SectionToolbarProps) {
  return (
    <div
      className="edit-section-fab-sticky"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 3,
        height: 0,
        display: 'flex',
        justifyContent: 'flex-end',
        // height:0 parent + default align-items:stretch would collapse the
        // panel; pin to start so the inner container keeps its natural height.
        alignItems: 'flex-start',
        pointerEvents: 'none',
      }}
    >
      <div
        className="edit-section-fab"
        style={{
          marginTop: 14,
          marginRight: 14,
          boxSizing: 'border-box',
          background: '#FFFFFF',
          borderRadius: 8,
          boxShadow: SHADOW,
          padding: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 6,
          overflow: 'hidden',
          // Hidden by default; revealed via the section-hover-zone:hover
          // .edit-section-fab CSS rule already in App.tsx.
          opacity: 0,
          transform: 'translateY(-4px)',
          transition:
            'opacity 0.15s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: 'none',
        }}
      >
        <LabelButton
          onClick={onEditSection}
          icon={<EditGlyph />}
          iconBox={{ width: 18.5, height: 18.5 }}
          label="Edit Section"
        />
        <LabelButton
          onClick={onAskFollowUp}
          icon={<AIGlyph />}
          iconBox={{ width: 20, height: 18.323 }}
          label="Ask follow up"
        />
        <ToolRow>
          <ToolButton onClick={onDuplicate} ariaLabel="Duplicate">
            <IconBox width={18} height={18}><DuplicateGlyph /></IconBox>
          </ToolButton>
          <ToolButton onClick={onLike} ariaLabel="Like">
            <IconBox width={20} height={18}><HeartGlyph /></IconBox>
          </ToolButton>
          <ToolButton onClick={onMoveUp} ariaLabel="Move up">
            <IconBox width={14} height={16}><ArrowUpGlyph /></IconBox>
          </ToolButton>
          <ToolButton onClick={onMoveDown} ariaLabel="Move down">
            <IconBox width={14} height={16}><ArrowDownGlyph /></IconBox>
          </ToolButton>
        </ToolRow>
        <LabelButton
          onClick={onRemove}
          icon={<TrashGlyph />}
          iconBox={{ width: 16, height: 18 }}
          label="Remove"
          danger
        />
      </div>
    </div>
  )
}

// Figma 80:11377 / 80:11378 / 80:11384 — full-width labeled action.
// Bordered rect, 4px radius, white bg. Icon (22 slot) + 11px gap + label.
// pl 11 / pr 22 / py 11. Hover: subtle inset tint clipped to the 4px radius.
function LabelButton({
  onClick,
  icon,
  iconBox,
  label,
  danger = false,
}: {
  onClick: (e: React.MouseEvent) => void
  icon: ReactNode
  iconBox: { width: number; height: number }
  label: string
  danger?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  const color = danger ? FG_DANGER : FG_DEFAULT
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        boxSizing: 'border-box',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        background: '#FFFFFF',
        border: BORDER,
        borderRadius: 4,
        padding: '11px 22px 11px 11px',
        margin: 0,
        font: 'inherit',
        cursor: 'pointer',
        pointerEvents: 'auto',
        width: '100%',
        textAlign: 'left',
        overflow: 'hidden',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.04)',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.15s ease',
          pointerEvents: 'none',
        }}
      />
      <IconBox width={iconBox.width} height={iconBox.height} color={color}>
        {icon}
      </IconBox>
      <span
        style={{
          position: 'relative',
          fontFamily: CLARKSON,
          fontWeight: 500,
          fontSize: 12,
          lineHeight: '22px',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          color,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </button>
  )
}

// Figma 80:11379 — 4-tool row, 1px border, 6px radius, 4px padding, 164px wide,
// justify-between (4×36 cells + 2×4 padding + auto gaps = 164).
function ToolRow({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        border: BORDER,
        borderRadius: 6,
        padding: 4,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        width: 164,
      }}
    >
      {children}
    </div>
  )
}

// Figma 80:11380-83 — 36×36 tool cell, 4px radius, white bg, subtle gray
// hover tint. The Figma's 44×44 "Target" underlay is the Rosetta Toolbox
// hover affordance; flattened to a background tint here.
function ToolButton({
  onClick,
  children,
  ariaLabel,
}: {
  onClick: (e: React.MouseEvent) => void
  children: ReactNode
  ariaLabel: string
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={ariaLabel}
      style={{
        boxSizing: 'border-box',
        position: 'relative',
        width: 36,
        height: 36,
        border: 'none',
        background: hovered ? 'rgba(0,0,0,0.06)' : '#FFFFFF',
        borderRadius: 4,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
        margin: 0,
        font: 'inherit',
        pointerEvents: 'auto',
        color: FG_DEFAULT,
        transition: 'background 160ms ease',
      }}
    >
      {children}
    </button>
  )
}

// 22×22 icon slot — every icon in the Figma is centered inside this slot
// at its intrinsic dimensions. The inner block sizes the SVG to the icon's
// natural geometry from the spec so paths stay crisp.
function IconBox({
  children,
  width,
  height,
  color,
}: {
  children: ReactNode
  width: number
  height: number
  color?: string
}) {
  return (
    <div
      style={{
        position: 'relative',
        width: 22,
        height: 22,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        color,
      }}
    >
      <div style={{ width, height, display: 'block' }}>{children}</div>
    </div>
  )
}

// ── Glyphs (paths lifted verbatim from Figma node 80:11376 assets) ──

// Figma asset 88a4ee0f — viewBox 18.5×18.5. Rosetta Edit (1:544).
function EditGlyph() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 18.5 18.5"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.5 5L5 18.5H0V13.5L13.5 0L18.5 5ZM10.677 5.6514L2 14.3284V16.5H4.17157L12.8486 7.82297L10.677 5.6514ZM14.2628 6.40876L15.6716 5L13.5 2.82843L12.0912 4.23718L14.2628 6.40876Z"
      />
    </svg>
  )
}

// Figma node I80:11378;2787:17077;11051:4043 — viewBox 20×18.323.
// Three filled circles per the AI Dots primitive (Rosetta 80:2461).
function AIGlyph() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 20 18.3226"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path d="M5.95566 0H5.94803C2.66302 0 0 2.66473 0 5.95184C0 9.23895 2.66302 11.9037 5.94803 11.9037H5.95566C9.24066 11.9037 11.9037 9.23895 11.9037 5.95184C11.9037 2.66473 9.24066 0 5.95566 0Z" />
      <path d="M6.00793 15.9194V15.9225C6.00793 17.248 7.08318 18.3226 8.40956 18.3226C9.73593 18.3226 10.8112 17.248 10.8112 15.9225V15.9194C10.8112 14.5939 9.73593 13.5193 8.40955 13.5193C7.08318 13.5193 6.00793 14.5939 6.00793 15.9194Z" />
      <path d="M20 11.4332V11.4284C20 9.35366 18.2936 7.67175 16.1887 7.67175C14.0838 7.67175 12.3775 9.35366 12.3775 11.4284V11.4332C12.3775 13.508 14.0838 15.1899 16.1887 15.1899C18.2936 15.1899 20 13.508 20 11.4332Z" />
    </svg>
  )
}

// Figma asset fe485433 — viewBox 18×18. Rosetta Duplicate (1:613).
function DuplicateGlyph() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 18 18"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 14V0H14V4H18V18H4V14H0ZM2 2H12V12H2V2ZM6 14V16H16V6H14V14H6Z"
      />
    </svg>
  )
}

// Figma node I80:11381;40:59137;135:39 — viewBox 20×18. Rosetta Heart (80:2541).
function HeartGlyph() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 20 18"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.5 0C7.36016 0 9.00463 0.923449 10 2.33692C10.9954 0.923449 12.6398 0 14.5 0C17.5376 0 20 2.46243 20 5.5C20 8.99784 17.6103 12.1241 15.4542 14.2625C14.3506 15.357 13.2509 16.2486 12.4286 16.8662C11.8959 17.2662 11.3483 17.6473 10.789 18H9.22769C9.22769 18 7.95379 17.1908 7.58988 16.9304C6.76463 16.3398 5.66105 15.48 4.55352 14.4051C2.38001 12.2955 0 9.17177 0 5.5C0 2.46243 2.46243 0 5.5 0ZM2 5.5C2 3.567 3.567 2 5.5 2C7.433 2 9 3.567 9 5.5V6H11V5.5C11 3.567 12.567 2 14.5 2C16.433 2 18 3.567 18 5.5C18 8.142 16.1397 10.7658 14.0458 12.8424C13.0244 13.8554 11.9991 14.6875 11.2276 15.2669C10.7795 15.6034 10.4198 15.8526 10.2007 16H9.78331C9.5665 15.863 9.20529 15.6271 8.75387 15.304C7.98537 14.754 6.96395 13.9575 5.94648 12.9699C3.86999 10.9545 2 8.32823 2 5.5Z"
      />
    </svg>
  )
}

// Figma node I80:11382;40:59137;220:275 — viewBox 14×16. Rosetta Arrow Up (9:1756).
function ArrowUpGlyph() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 14 16"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path d="M0 9.75V7L7 0L14 7V9.75L8 3.75V16H6V3.75L0 9.75Z" />
    </svg>
  )
}

// Figma node I80:11383;40:59137;220:273 — viewBox 14×16. Rosetta Arrow Down (80:2543).
function ArrowDownGlyph() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 14 16"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path d="M14 6.25V9L7 16L0 9L0 6.25L6 12.25V0L8 0V12.25L14 6.25Z" />
    </svg>
  )
}

// Figma node I80:11384;2787:17077;3:598 — viewBox 16×18. Rosetta Trash (1:615).
// Rendered in currentColor; the Remove LabelButton sets that to FG_DANGER.
function TrashGlyph() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 16 18"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
      aria-hidden
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 0H11V2H16V4H15V15C15 16.6569 13.6569 18 12 18H4C2.34315 18 1 16.6569 1 15V4H0V2H5V0ZM3 4V15C3 15.5523 3.44772 16 4 16H12C12.5523 16 13 15.5523 13 15V4H3ZM7 6V14H5V6H7ZM11 6V14H9V6H11Z"
      />
    </svg>
  )
}

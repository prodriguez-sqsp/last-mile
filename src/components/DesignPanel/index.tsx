import React, { useState, useRef, useLayoutEffect, useEffect, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import type { TabbedComponentSchema, TabbedSchemaField, ContainerStyles, AnchorPosition, AnySchemaField } from '../../types/schema-extensions'
import { isListField } from '../../types/schema-extensions'
import { FieldRow, useScrub, ListFieldSection } from '../ContentPanel'
import {
  SECTION_THEMES,
  type SectionTheme,
  type SectionThemeId,
  Field,
  PaddingField,
  TransformsLayout2,
  type PaddingValue,
  type TransformsValue,
  type AnchorValue,
} from 'site-builder-foundation'

// ── Anchor string ↔ {x,y} adapters ──────────────────────────────────────
// containerStyles.anchor is an AnchorPosition string for historical
// reasons; the ProUI TransformOriginInput (and therefore TransformsLayout2)
// expects `{ x, y }` percentages. These adapters keep the stored shape
// stable while letting the new cells consume the normalized form.

const ANCHOR_TO_XY: Record<AnchorPosition, AnchorValue> = {
  'top-left':      { x: 0,   y: 0   },
  'top-center':    { x: 50,  y: 0   },
  'top-right':     { x: 100, y: 0   },
  'center-left':   { x: 0,   y: 50  },
  'center':        { x: 50,  y: 50  },
  'center-right':  { x: 100, y: 50  },
  'bottom-left':   { x: 0,   y: 100 },
  'bottom-center': { x: 50,  y: 100 },
  'bottom-right':  { x: 100, y: 100 },
}

function xyToAnchor({ x, y }: AnchorValue): AnchorPosition {
  const row = y < 33 ? 'top' : y > 66 ? 'bottom' : 'center'
  const col = x < 33 ? 'left' : x > 66 ? 'right' : 'center'
  if (row === 'center' && col === 'center') return 'center'
  return `${row}-${col}` as AnchorPosition
}

// Schema field keys that the LLM sometimes emits to control the section's
// color theme. We hide these from the Design tab because the Color theme
// control at the top is the canonical source of truth — keeping both around
// would let the user pick conflicting values.
const THEME_FIELD_KEYS: ReadonlySet<string> = new Set([
  'theme',
  'sectiontheme',
  'section_theme',
  'colortheme',
  'color_theme',
])
const ComponentGlyph = ({ size = 14, color = '#999' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M10 10.5V11.5L7.5 14H6.5L4 11.5V10.5L6.5 8H7.5L10 10.5ZM6 6.5V7.5L3.5 10H2.5L0 7.5V6.5L2.5 4H3.5L6 6.5ZM14 6.5V7.5L11.5 10H10.5L8 7.5V6.5L10.5 4H11.5L14 6.5ZM10 2.5V3.5L7.5 6H6.5L4 3.5V2.5L6.5 0H7.5L10 2.5Z" fill={color} />
  </svg>
)

/**
 * Design Panel — schema-driven style controls + evergreen container styles.
 *
 * Section A: Generated style schema fields (tab === 'design')
 * Section B: Evergreen container controls (Layout, Transforms) — always present
 */

interface DesignPanelProps {
  schema: TabbedComponentSchema | null
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  containerStyles: ContainerStyles
  onContainerStyleChange: (partial: Partial<ContainerStyles>) => void
  themePalette: string[]
  componentTitle?: string
  // Section color theme control — only shown for generated sections
  sitePalette?: string[]
  sectionThemeId?: SectionThemeId | null
  themesInUse?: SectionThemeId[]
  sectionThemes?: readonly SectionTheme[]
  onSectionThemeChange?: (themeId: SectionThemeId) => void
  isGeneratedSection?: boolean
}

export default function DesignPanel({
  schema,
  values,
  onChange,
  containerStyles,
  onContainerStyleChange,
  themePalette,
  componentTitle,
  sitePalette,
  sectionThemeId,
  themesInUse = [],
  sectionThemes = SECTION_THEMES,
  onSectionThemeChange,
  isGeneratedSection = false,
}: DesignPanelProps) {
  const designFields = schema
    ? (Object.entries(schema).filter(([key, field]) => {
        // Hide LLM-generated theme/sectionTheme fields — the Color theme
        // control above is the source of truth for section theme. Otherwise
        // there's a duplicate "Theme" cell with stale values that flashes
        // the iframe but doesn't affect the visual.
        if (THEME_FIELD_KEYS.has(key.toLowerCase())) return false
        if (isListField(field)) {
          return Object.values(field.itemSchema).some(f => f.tab === 'design')
        }
        return (field as TabbedSchemaField).tab === 'design'
      }) as [string, AnySchemaField][])
    : []

  const showThemeControl = isGeneratedSection && !!sitePalette && !!onSectionThemeChange

  return (
    <div style={{ padding: '20px 22px', overflow: 'auto', flex: 1 }}>
      {/* Section 0: Color theme control (generated sections only) */}
      {showThemeControl && sitePalette && (
        <>
          <ColorThemeControl
            palette={sitePalette}
            currentThemeId={sectionThemeId}
            themesInUse={themesInUse}
            sectionThemes={sectionThemes}
            onChange={(id) => onSectionThemeChange!(id)}
          />
          <Divider />
        </>
      )}

      {/* Section A: Generated style schema fields */}
      {designFields.length > 0 && (
        <>
          {componentTitle && (
            <div style={{
              fontSize: 'var(--text-body-font-size)',
              lineHeight: 'var(--text-body-line-height)',
              fontWeight: 'var(--text-body-medium-weight)',
              color: '#1a1a1a',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <ComponentGlyph size={12} color="#1a1a1a" />
              {componentTitle}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {designFields.map(([key, field]) => {
              if (isListField(field)) {
                return (
                  <ListFieldSection
                    key={key}
                    listKey={key}
                    field={field}
                    values={values}
                    onChange={onChange}
                    themePalette={themePalette}
                    tabFilter="design"
                  />
                )
              }
              const f = field as TabbedSchemaField
              return (
                <FieldRow
                  key={key}
                  fieldKey={key}
                  field={f}
                  value={values[key] ?? f.defaultValue}
                  onChange={(val) => onChange(key, val)}
                  themePalette={themePalette}
                />
              )
            })}
          </div>
          <Divider />
        </>
      )}

      {/* Section B: Evergreen container styles — ProUI cells from foundation */}
      <ContainerStylesSection
        containerStyles={containerStyles}
        onContainerStyleChange={onContainerStyleChange}
      />
    </div>
  )
}

// ── Container styles section — ProUI cells wired to containerStyles state ──
//
// Renders the Layout (Padding) + Transforms cells using the foundation's
// ProUI primitives. Adapters translate between our `ContainerStyles` shape
// (paddingBlock/paddingInline as single numbers, anchor as enum string) and
// the cells' shapes (PaddingValue with 4 directions, AnchorValue as {x,y}).

function ContainerStylesSection({
  containerStyles,
  onContainerStyleChange,
}: {
  containerStyles: ContainerStyles
  onContainerStyleChange: (partial: Partial<ContainerStyles>) => void
}) {
  // Padding adapter — our state collapses vertical + horizontal into two
  // numbers. Mirror each into top/bottom and left/right so the ProUI
  // PaddingField can render in its linked mode. Unlinking isn't yet wired
  // on our side (containerStyles doesn't have per-direction slots); if the
  // user unlinks and edits individual directions, we persist via the
  // closest block/inline average and emit a console warning.
  const paddingValue: PaddingValue = useMemo(
    () => ({
      top: containerStyles.paddingBlock,
      bottom: containerStyles.paddingBlock,
      left: containerStyles.paddingInline,
      right: containerStyles.paddingInline,
    }),
    [containerStyles.paddingBlock, containerStyles.paddingInline],
  )

  const handlePaddingChange = useCallback(
    (next: PaddingValue) => {
      // Reconcile the 4-value model back to our 2-axis storage. When the
      // user's in linked mode the four values stay in sync so this is a
      // clean round-trip. If they unlinked and diverged, we coerce to the
      // top/left values (deterministic, not average).
      onContainerStyleChange({
        paddingBlock: next.top,
        paddingInline: next.left,
      })
    },
    [onContainerStyleChange],
  )

  // Transforms adapter — maps anchor string ↔ {x,y} on read + write.
  const transformsValue: TransformsValue = useMemo(
    () => ({
      opacity: containerStyles.opacity,
      rotate: containerStyles.rotate,
      scale: containerStyles.scale,
      skewX: containerStyles.skewX,
      skewY: containerStyles.skewY,
      offsetX: containerStyles.offsetX,
      offsetY: containerStyles.offsetY,
      anchor: ANCHOR_TO_XY[containerStyles.anchor],
    }),
    [
      containerStyles.opacity,
      containerStyles.rotate,
      containerStyles.scale,
      containerStyles.skewX,
      containerStyles.skewY,
      containerStyles.offsetX,
      containerStyles.offsetY,
      containerStyles.anchor,
    ],
  )

  const handleTransformsChange = useCallback(
    (partial: Partial<TransformsValue>) => {
      const next: Partial<ContainerStyles> = {}
      if (partial.opacity !== undefined) next.opacity = partial.opacity
      if (partial.rotate !== undefined) next.rotate = partial.rotate
      if (partial.scale !== undefined) next.scale = partial.scale
      if (partial.skewX !== undefined) next.skewX = partial.skewX
      if (partial.skewY !== undefined) next.skewY = partial.skewY
      if (partial.offsetX !== undefined) next.offsetX = partial.offsetX
      if (partial.offsetY !== undefined) next.offsetY = partial.offsetY
      if (partial.anchor !== undefined) next.anchor = xyToAnchor(partial.anchor)
      onContainerStyleChange(next)
    },
    [onContainerStyleChange],
  )

  return (
    // Override --proui-dialog-padding to 0 inside this subtree so the
    // ProUI Field primitive doesn't add its own horizontal inset on top
    // of the DesignPanel container's existing 22px padding (double-inset
    // would put the cells at 36px, not 22). The container is the sole
    // authority on horizontal inset; Fields inherit it.
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
        ['--proui-dialog-padding' as string]: '0px',
      } as React.CSSProperties}
    >
      <Field>
        <Field.Object column="1 / -1">
          <Field.Label primary>Layout</Field.Label>
        </Field.Object>
      </Field>
      <PaddingField value={paddingValue} onChange={handlePaddingChange} />
      <Divider />
      <TransformsLayout2 value={transformsValue} onChange={handleTransformsChange} />
    </div>
  )
}

// ── Color theme control ─────────────────────────────────────────────────────

function ColorThemeControl({
  palette,
  currentThemeId,
  themesInUse: _themesInUse,
  sectionThemes,
  onChange,
}: {
  palette: string[]
  currentThemeId: SectionThemeId | null | undefined
  themesInUse: SectionThemeId[]
  sectionThemes: readonly SectionTheme[]
  onChange: (id: SectionThemeId) => void
}) {
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const current = sectionThemes.find(t => t.id === currentThemeId) ?? sectionThemes[0]
  const bg   = palette[current.roles.background]
  const text = palette[current.roles.text]

  // Recompute trigger rect when opening + on scroll/resize while open. The
  // popover is portaled to document.body with fixed positioning so it escapes
  // the IDEPanel's overflow:auto clipping.
  useLayoutEffect(() => {
    if (!popoverOpen) return
    const update = () => {
      if (triggerRef.current) {
        setTriggerRect(triggerRef.current.getBoundingClientRect())
      }
    }
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [popoverOpen])

  // Click outside to dismiss — capture pointerdown so selection inside the
  // popover still fires its click handler before we close.
  useEffect(() => {
    if (!popoverOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (popoverRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      setPopoverOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [popoverOpen])

  return (
    <div>
      <SectionHeader>Color theme</SectionHeader>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setPopoverOpen(o => !o)}
        style={{
          width: '100%',
          height: 56,
          padding: '0 16px',
          background: bg,
          color: text,
          border: '1px solid rgba(0,0,0,0.08)',
          borderRadius: 8,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: 'Clarkson, Helvetica, sans-serif',
          outline: 'none',
        }}
      >
        <span style={{ fontSize: 26, fontWeight: 400, lineHeight: 1 }}>Aa</span>
        <span style={{
          fontSize: 'var(--text-label-font-size)',
          lineHeight: 'var(--text-label-line-height)',
          fontWeight: 'var(--text-label-font-weight)',
          letterSpacing: 'var(--text-label-letter-spacing)',
          textTransform: 'uppercase',
        }}>
          {current.name}
        </span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ color: text, opacity: 0.6 }}>
          <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {popoverOpen && triggerRect && createPortal(
        <div
          ref={popoverRef}
          style={{
            position: 'fixed',
            top: triggerRect.bottom + 6,
            left: triggerRect.left,
            width: triggerRect.width,
            zIndex: 10000,
            background: '#FFFFFF',
            borderRadius: 10,
            boxShadow: '0 12px 40px rgba(0,0,0,0.16), 0 2px 8px rgba(0,0,0,0.08)',
            padding: 14,
            height: 350,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {sectionThemes.map(theme => {
            const tBg   = palette[theme.roles.background]
            const tText = palette[theme.roles.text]
            const tHead = palette[theme.roles.heading]
            const selected = theme.id === currentThemeId
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChange(theme.id)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '48px 1fr',
                  alignItems: 'center',
                  gap: 12,
                  height: 56,
                  padding: '8px 14px',
                  background: tBg,
                  color: tText,
                  border: selected ? '2px solid #1a1a1a' : '1px solid rgba(0,0,0,0.08)',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontFamily: 'Clarkson, Helvetica, sans-serif',
                  outline: 'none',
                }}
              >
                <span style={{ fontSize: 28, lineHeight: 1, color: tHead, textAlign: 'left' }}>Aa</span>
                <span style={{
                  fontSize: 'var(--text-label-font-size)',
                  lineHeight: 'var(--text-label-line-height)',
                  fontWeight: 'var(--text-label-font-weight)',
                  letterSpacing: 'var(--text-label-letter-spacing)',
                  textTransform: 'uppercase',
                  color: tText,
                  textAlign: 'center',
                }}>
                  {theme.name}
                </span>
              </button>
            )
          })}
        </div>,
        document.body,
      )}
    </div>
  )
}

// ── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 'var(--text-body-font-size)',
      lineHeight: 'var(--text-body-line-height)',
      fontWeight: 'var(--text-body-medium-weight)',
      color: '#1a1a1a',
      marginBottom: 16,
    }}>
      {children}
    </div>
  )
}

function Divider() {
  return <div style={{ height: 1, background: '#E8E8E8', margin: '20px 0' }} />
}

function TransformRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
      minHeight: 36,
    }}>
      <span style={labelStyle}>{label}</span>
      {children}
    </div>
  )
}

function CompactInput({
  value,
  suffix,
  label,
  icon,
  onChange,
  width = 100,
}: {
  value: number
  suffix: string
  label?: string
  icon?: React.ReactNode
  onChange: (v: number) => void
  width?: number
}) {
  const onScrub = useScrub(value, onChange)

  return (
    <div
      onMouseDown={onScrub}
      style={{
        display: 'flex',
        alignItems: 'center',
        width,
        height: 36,
        background: '#F5F5F5',
        borderRadius: 6,
        overflow: 'hidden',
        cursor: 'ew-resize',
      }}
    >
      {icon && (
        <div style={{
          width: 28,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: '#999',
          cursor: 'ew-resize',
        }}>
          {icon}
        </div>
      )}
      <input
        type="text"
        value={`${Number.isInteger(value) ? value : Number(value.toFixed(2))}${suffix}`}
        onChange={(e) => {
          const stripped = e.target.value.replace(/[^0-9.\-]/g, '')
          const n = Number(stripped)
          if (!isNaN(n)) onChange(Number(n.toFixed(2)))
        }}
        style={{
          flex: 1,
          height: '100%',
          border: 'none',
          background: 'transparent',
          fontSize: 'var(--text-body-font-size)',
          color: '#1a1a1a',
          outline: 'none',
          padding: icon ? '0 8px 0 0' : '0 8px',
          textAlign: icon ? 'left' : 'right',
        }}
      />
      {label && (
        <span style={{
          fontSize: 'var(--text-caption-font-size)',
          lineHeight: 'var(--text-caption-line-height)',
          color: '#999',
          paddingRight: 8,
          flexShrink: 0,
        }}>
          {label}
        </span>
      )}
    </div>
  )
}

function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div style={{
      display: 'flex',
      background: '#F5F5F5',
      borderRadius: 6,
      overflow: 'hidden',
    }}>
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          style={{
            height: 32,
            padding: '0 16px',
            border: 'none',
            background: value === opt ? '#fff' : 'transparent',
            boxShadow: value === opt ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            borderRadius: value === opt ? 5 : 0,
            fontSize: 'var(--text-body-font-size)',
            fontWeight: value === opt ? 'var(--text-body-medium-weight)' : 'var(--text-body-font-weight)',
            color: value === opt ? '#1a1a1a' : '#999',
            cursor: 'pointer',
            outline: 'none',
            transition: 'all 0.15s ease',
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

// ── Anchor grid (3×3 dot picker) ────────────────────────────────────────────

const ANCHOR_POSITIONS: AnchorPosition[] = [
  'top-left', 'top-center', 'top-right',
  'center-left', 'center', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]

function AnchorGrid({ value, onChange }: { value: AnchorPosition; onChange: (v: AnchorPosition) => void }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 12px)',
      gridTemplateRows: 'repeat(3, 12px)',
      gap: 4,
      padding: 4,
      background: '#F5F5F5',
      borderRadius: 6,
    }}>
      {ANCHOR_POSITIONS.map((pos) => (
        <button
          key={pos}
          onClick={() => onChange(pos)}
          style={{
            width: 12,
            height: 12,
            borderRadius: '50%',
            border: 'none',
            background: value === pos ? '#1a1a1a' : '#ccc',
            cursor: 'pointer',
            padding: 0,
            outline: 'none',
            transition: 'background 0.15s ease',
          }}
        />
      ))}
    </div>
  )
}

// ── Icons ────────────────────────────────────────────────────────────────────

function PaddingVerticalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
      <rect x="2" y="1" width="10" height="12" rx="1" />
      <line x1="4" y1="3.5" x2="10" y2="3.5" />
      <line x1="4" y1="10.5" x2="10" y2="10.5" />
    </svg>
  )
}

function PaddingHorizontalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
      <rect x="1" y="2" width="12" height="10" rx="1" />
      <line x1="3.5" y1="4" x2="3.5" y2="10" />
      <line x1="10.5" y1="4" x2="10.5" y2="10" />
    </svg>
  )
}

// fontWeight stays as a literal because React.CSSProperties' fontWeight type
// is a number union and doesn't accept CSS var strings without an ugly cast.
// The literal 400 matches the --text-body-font-weight token value; if the
// design platform shifts Body's weight, update here too.
const labelStyle: React.CSSProperties = {
  fontSize: 'var(--text-body-font-size)',
  lineHeight: 'var(--text-body-line-height)',
  fontWeight: 400,
  color: '#1a1a1a',
  flexShrink: 0,
}

import React from 'react'
import type { TabbedComponentSchema, TabbedSchemaField, ContainerStyles, AnchorPosition, AnySchemaField } from '../../types/schema-extensions'
import { isListField } from '../../types/schema-extensions'
import { FieldRow, useScrub, ListFieldSection } from '../ContentPanel'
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
}

export default function DesignPanel({
  schema,
  values,
  onChange,
  containerStyles,
  onContainerStyleChange,
  themePalette,
  componentTitle,
}: DesignPanelProps) {
  const designFields = schema
    ? (Object.entries(schema).filter(([, field]) => {
        if (isListField(field)) {
          return Object.values(field.itemSchema).some(f => f.tab === 'design')
        }
        return (field as TabbedSchemaField).tab === 'design'
      }) as [string, AnySchemaField][])
    : []

  return (
    <div style={{ padding: '20px 22px', overflow: 'auto', flex: 1 }}>
      {/* Section A: Generated style schema fields */}
      {designFields.length > 0 && (
        <>
          {componentTitle && (
            <div style={{
              fontSize: 14,
              fontWeight: 600,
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

      {/* Section B: Evergreen container styles */}
      <SectionHeader>Layout</SectionHeader>

      {/* Padding */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={labelStyle}>Padding</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <CompactInput
            value={containerStyles.paddingBlock}
            suffix="px"
            icon={<PaddingVerticalIcon />}
            onChange={(v) => onContainerStyleChange({ paddingBlock: v })}
          />
          <CompactInput
            value={containerStyles.paddingInline}
            suffix="px"
            icon={<PaddingHorizontalIcon />}
            onChange={(v) => onContainerStyleChange({ paddingInline: v })}
          />
        </div>
      </div>

      <Divider />
      <SectionHeader>Transforms</SectionHeader>

      {/* 2D / 3D toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 16 }}>
        <SegmentedToggle
          options={['2D', '3D'] as const}
          value={containerStyles.transformMode === '2d' ? '2D' : '3D'}
          onChange={(v) => onContainerStyleChange({ transformMode: v === '2D' ? '2d' : '3d' })}
        />
      </div>

      {/* Opacity */}
      <TransformRow label="Opacity">
        <CompactInput
          value={containerStyles.opacity}
          suffix="%"
          onChange={(v) => onContainerStyleChange({ opacity: v })}
          width={100}
        />
      </TransformRow>

      {/* Rotate */}
      <TransformRow label="Rotate">
        <CompactInput
          value={containerStyles.rotate}
          suffix="°"
          onChange={(v) => onContainerStyleChange({ rotate: v })}
          width={100}
        />
      </TransformRow>

      {/* Scale */}
      <TransformRow label="Scale">
        <CompactInput
          value={containerStyles.scale}
          suffix="%"
          onChange={(v) => onContainerStyleChange({ scale: v })}
          width={100}
        />
      </TransformRow>

      {/* Skew */}
      <TransformRow label="Skew">
        <div style={{ display: 'flex', gap: 8 }}>
          <CompactInput
            value={containerStyles.skewX}
            suffix="°"
            label="X"
            onChange={(v) => onContainerStyleChange({ skewX: v })}
            width={80}
          />
          <CompactInput
            value={containerStyles.skewY}
            suffix="°"
            label="Y"
            onChange={(v) => onContainerStyleChange({ skewY: v })}
            width={80}
          />
        </div>
      </TransformRow>

      {/* Offset */}
      <TransformRow label="Offset">
        <div style={{ display: 'flex', gap: 8 }}>
          <CompactInput
            value={containerStyles.offsetX}
            suffix="px"
            label="X"
            onChange={(v) => onContainerStyleChange({ offsetX: v })}
            width={80}
          />
          <CompactInput
            value={containerStyles.offsetY}
            suffix="px"
            label="Y"
            onChange={(v) => onContainerStyleChange({ offsetY: v })}
            width={80}
          />
        </div>
      </TransformRow>

      {/* Anchor */}
      <TransformRow label="Anchor">
        <AnchorGrid
          value={containerStyles.anchor}
          onChange={(v) => onContainerStyleChange({ anchor: v })}
        />
      </TransformRow>
    </div>
  )
}

// ── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 14,
      fontWeight: 600,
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
          fontSize: 14,
          color: '#1a1a1a',
          outline: 'none',
          padding: icon ? '0 8px 0 0' : '0 8px',
          textAlign: icon ? 'left' : 'right',
        }}
      />
      {label && (
        <span style={{
          fontSize: 12,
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
            fontSize: 13,
            fontWeight: value === opt ? 600 : 400,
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

const labelStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 400,
  color: '#1a1a1a',
  flexShrink: 0,
}

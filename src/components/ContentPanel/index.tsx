import React, { useState } from 'react'
import type { TabbedComponentSchema, TabbedSchemaField, TabbedListSchemaField, AnySchemaField } from '../../types/schema-extensions'
import { isListField } from '../../types/schema-extensions'
import ThemeColorPicker from '../ThemeColorPicker'
const ComponentGlyph = ({ size = 14, color = '#999' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M10 10.5V11.5L7.5 14H6.5L4 11.5V10.5L6.5 8H7.5L10 10.5ZM6 6.5V7.5L3.5 10H2.5L0 7.5V6.5L2.5 4H3.5L6 6.5ZM14 6.5V7.5L11.5 10H10.5L8 7.5V6.5L10.5 4H11.5L14 6.5ZM10 2.5V3.5L7.5 6H6.5L4 3.5V2.5L6.5 0H7.5L10 2.5Z" fill={color} />
  </svg>
)

/**
 * Content Panel — schema-driven controls for the Content tab.
 *
 * Displays fields where `tab !== 'design'` (defaulting to content).
 * Layout matches the demo: label left, control right, horizontal rows.
 */

interface ContentPanelProps {
  schema: TabbedComponentSchema | null
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  componentTitle: string
  themePalette: string[]
  isLoading?: boolean
}

export default function ContentPanel({ schema, values, onChange, componentTitle, themePalette, isLoading }: ContentPanelProps) {
  if (isLoading) {
    return (
      <div style={{ padding: '24px 22px', color: '#999', fontSize: 13 }}>
        Generating schema...
      </div>
    )
  }

  if (!schema) {
    return (
      <div style={{ padding: '24px 22px', color: '#999', fontSize: 13 }}>
        No schema detected. Select an idea or export a <code>schema</code> from your component.
      </div>
    )
  }

  const contentFields = Object.entries(schema).filter(([, field]) => {
    if (isListField(field)) {
      return field.tab !== 'design' || Object.values(field.itemSchema).some(f => f.tab !== 'design')
    }
    return (field as TabbedSchemaField).tab !== 'design'
  }) as [string, AnySchemaField][]

  if (contentFields.length === 0) {
    return (
      <div style={{ padding: '24px 20px', color: '#999', fontSize: 13 }}>
        No content fields in schema.
      </div>
    )
  }

  return (
    <div style={{ padding: '20px 22px', overflow: 'auto', flex: 1 }}>
      {/* Component title */}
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

      {/* Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {contentFields.map(([key, field]) => {
          if (isListField(field)) {
            return (
              <ListFieldSection
                key={key}
                listKey={key}
                field={field}
                values={values}
                onChange={onChange}
                themePalette={themePalette}
                tabFilter="content"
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
    </div>
  )
}

// ── Shared field row: label left, control right ────────────────────────────

function FieldRow({
  fieldKey,
  field,
  value,
  onChange,
  themePalette,
}: {
  fieldKey: string
  field: TabbedSchemaField
  value: unknown
  onChange: (value: unknown) => void
  themePalette: string[]
}) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 36,
    }}>
      <label style={{
        fontSize: 14,
        fontWeight: 400,
        color: '#1a1a1a',
        flexShrink: 1,
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        marginRight: 12,
      }}>
        {(field.label || fieldKey).replace(/^(Section|Component|Block)\s+/i, '')}
      </label>

      <div style={{
        flexShrink: 0,
        width: (field.type === 'string' || field.type === 'number') ? 160 : undefined,
        display: 'flex',
        justifyContent: 'flex-end',
      }}>
        {(field.type === 'string' || (field.type as string) === 'image') && (
          <StringInput value={String(value)} onChange={onChange} />
        )}
        {field.type === 'number' && (
          <NumberInput
            value={Number(value)}
            onChange={onChange}
            min={(field as any).min}
            max={(field as any).max}
            step={(field as any).step}
            unit={(field as any).unit}
          />
        )}
        {field.type === 'color' && (
          <ThemeColorPicker
            value={String(value)}
            onChange={(v) => onChange(v)}
            themePalette={themePalette}
          />
        )}
        {field.type === 'boolean' && (
          <ToggleSwitch value={Boolean(value)} onChange={onChange} />
        )}
        {(field.type as string) === 'select' && (
          <select
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            style={{
              fontSize: 13,
              padding: '4px 8px',
              borderRadius: 4,
              border: '1px solid #ddd',
              background: '#fff',
              color: '#1a1a1a',
              minWidth: 120,
            }}
          >
            {((field as any).options || []).map((opt: string) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}

// ── Controls ────────────────────────────────────────────────────────────────

function StringInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: 160,
        height: 36,
        padding: '0 10px',
        border: 'none',
        borderRadius: 6,
        fontSize: 14,
        color: '#1a1a1a',
        background: '#F5F5F5',
        outline: 'none',
        textAlign: 'right',
        textOverflow: 'ellipsis',
      }}
    />
  )
}

function useScrub(value: number, onChange: (v: number) => void, step = 1) {
  const startX = React.useRef(0)
  const startVal = React.useRef(0)

  const onMouseDown = React.useCallback((e: React.MouseEvent) => {
    const isInput = (e.target as HTMLElement).tagName === 'INPUT'
    const inputEl = isInput ? e.target as HTMLInputElement : null
    startX.current = e.clientX
    startVal.current = value
    let scrubbing = false

    const onMove = (ev: MouseEvent) => {
      if (!scrubbing && Math.abs(ev.clientX - startX.current) > 3) {
        scrubbing = true
        if (inputEl) inputEl.blur()
      }
      if (scrubbing) {
        ev.preventDefault()
        const delta = Math.round((ev.clientX - startX.current) / 4) * step
        const raw = startVal.current + delta
        // Clamp to 3 digits before decimal, 2 after (XXX.XX)
        const clamped = Math.max(-999, Math.min(999, raw))
        onChange(Number(clamped.toFixed(2)))
      }
    }
    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      if (!scrubbing && inputEl) {
        inputEl.focus()
        inputEl.select()
      }
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [value, onChange, step])

  return onMouseDown
}

function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
  unit,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
}) {
  const [hovered, setHovered] = React.useState(false)
  const onScrub = useScrub(value, (v) => {
    const clamped = Math.max(min ?? -Infinity, Math.min(max ?? Infinity, v))
    onChange(clamped)
  }, step ?? 1)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseDown={onScrub}
      style={{
        width: 160,
        height: 36,
        borderRadius: 6,
        background: '#F5F5F5',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        cursor: 'ew-resize',
      }}
    >
      <input
        type="text"
        value={Number.isInteger(value) ? value : Number(value.toFixed(2))}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (!isNaN(n)) onChange(Number(n.toFixed(2)))
        }}
        style={{
          width: '100%',
          height: '100%',
          padding: '0 32px 0 10px',
          border: 'none',
          borderRadius: 6,
          fontSize: 14,
          color: '#1a1a1a',
          background: 'transparent',
          outline: 'none',
          textAlign: 'right',
          cursor: 'ew-resize',
        }}
      />
      {/* Unit suffix — always visible when present */}
      {unit && (
        <span style={{
          position: 'absolute',
          right: hovered ? 24 : 10,
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: 11,
          color: '#999',
          pointerEvents: 'none',
          transition: 'right 0.15s ease',
        }}>{unit}</span>
      )}
      {/* Scrubber icon — visible on hover */}
      <div style={{
        position: 'absolute',
        right: 8,
        top: '50%',
        transform: 'translateY(-50%)',
        opacity: hovered ? 1 : 0,
        transition: 'opacity 0.15s ease',
        pointerEvents: 'none',
        color: '#999',
        display: 'flex',
        alignItems: 'center',
      }}>
        <ScrubberIcon />
      </div>
    </div>
  )
}


function ToggleSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      style={{
        width: 40,
        height: 22,
        borderRadius: 11,
        border: 'none',
        background: value ? '#1a1a1a' : '#ddd',
        cursor: 'pointer',
        position: 'relative',
        padding: 0,
        outline: 'none',
      }}
    >
      <div style={{
        width: 18,
        height: 18,
        borderRadius: 9,
        background: '#fff',
        position: 'absolute',
        top: 2,
        left: value ? 20 : 2,
        transition: 'left 0.15s ease',
        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
      }} />
    </button>
  )
}

function ScrubberIcon() {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4,1 1,5 4,9" />
      <polyline points="10,1 13,5 10,9" />
    </svg>
  )
}

// ── List Field Section ─────────────────────────────────────────────────────

function ListFieldSection({
  listKey,
  field,
  values,
  onChange,
  themePalette,
  tabFilter = 'content',
}: {
  listKey: string
  field: TabbedListSchemaField
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  themePalette: string[]
  tabFilter?: 'content' | 'design'
}) {
  const count = (values[`${listKey}_count`] as number) ?? field.defaultCount
  const [expandedItem, setExpandedItem] = useState<number | null>(null)

  const visibleItemFields = Object.entries(field.itemSchema).filter(([, f]) =>
    tabFilter === 'content' ? f.tab !== 'design' : f.tab === 'design'
  )

  if (visibleItemFields.length === 0) return null

  const handleAdd = () => {
    const newIndex = count
    for (const [itemKey, itemField] of Object.entries(field.itemSchema)) {
      const lastVal = values[`${listKey}_item_${count - 1}_${itemKey}`]
      onChange(`${listKey}_item_${newIndex}_${itemKey}`, lastVal ?? itemField.defaultValue)
    }
    onChange(`${listKey}_count`, count + 1)
    // Use a unique nonce so repeated +/- clicks don't collide in the dedup ref
    onChange(`${listKey}__add`, Date.now() + Math.random())
  }

  const handleRemove = () => {
    if (count <= 1) return
    onChange(`${listKey}__remove`, Date.now() + Math.random())
    onChange(`${listKey}_count`, count - 1)
  }

  return (
    <div style={{ marginBottom: 4 }}>
      {/* Item count row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 36,
        marginBottom: 8,
      }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
          {field.label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <CountButton label="−" onClick={handleRemove} disabled={count <= 1} />
          <span style={{
            fontSize: 13,
            fontWeight: 500,
            color: '#1a1a1a',
            minWidth: 24,
            textAlign: 'center',
          }}>
            {count}
          </span>
          <CountButton label="+" onClick={handleAdd} disabled={false} />
        </div>
      </div>

      {/* Collapsible items */}
      {Array.from({ length: count }, (_, i) => {
        const isExpanded = expandedItem === i
        return (
          <div key={i} style={{ marginBottom: 2 }}>
            <button
              onClick={() => setExpandedItem(isExpanded ? null : i)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                width: '100%',
                padding: '8px 0',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 500,
                color: '#666',
                textAlign: 'left',
              }}
            >
              <span style={{
                display: 'inline-block',
                width: 12,
                textAlign: 'center',
                fontSize: 10,
                color: '#999',
                transition: 'transform 0.15s ease',
                transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
              }}>
                ▶
              </span>
              Item {i + 1}
            </button>
            {isExpanded && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                padding: '4px 0 12px 18px',
              }}>
                {visibleItemFields.map(([itemKey, itemField]) => (
                  <FieldRow
                    key={itemKey}
                    fieldKey={itemKey}
                    field={itemField}
                    value={values[`${listKey}_item_${i}_${itemKey}`] ?? itemField.defaultValue}
                    onChange={(val) => onChange(`${listKey}_item_${i}_${itemKey}`, val)}
                    themePalette={themePalette}
                  />
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function CountButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 28,
        height: 28,
        borderRadius: 6,
        border: 'none',
        background: hovered && !disabled ? '#E8E8E8' : '#F5F5F5',
        color: disabled ? '#ccc' : '#1a1a1a',
        fontSize: 16,
        fontWeight: 500,
        cursor: disabled ? 'default' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.1s ease',
      }}
    >
      {label}
    </button>
  )
}

// Re-export FieldRow, useScrub, ListFieldSection for use by DesignPanel
export { FieldRow, useScrub, ListFieldSection }

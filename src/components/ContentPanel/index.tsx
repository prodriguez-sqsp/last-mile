import React from 'react'
import type { TabbedComponentSchema, TabbedSchemaField } from '../../types/schema-extensions'
import ThemeColorPicker from '../ThemeColorPicker'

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
}

export default function ContentPanel({ schema, values, onChange, componentTitle, themePalette }: ContentPanelProps) {
  if (!schema) {
    return (
      <div style={{ padding: '24px 20px', color: '#999', fontSize: 13 }}>
        No schema detected. Select an idea or export a <code>schema</code> from your component.
      </div>
    )
  }

  const contentFields = Object.entries(schema).filter(
    ([, field]) => (field as TabbedSchemaField).tab !== 'design'
  ) as [string, TabbedSchemaField][]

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
        fontSize: 16,
        fontWeight: 600,
        color: '#1a1a1a',
        marginBottom: 20,
      }}>
        {componentTitle}
      </div>

      {/* Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {contentFields.map(([key, field]) => (
          <FieldRow
            key={key}
            fieldKey={key}
            field={field}
            value={values[key] ?? field.defaultValue}
            onChange={(val) => onChange(key, val)}
            themePalette={themePalette}
          />
        ))}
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
        flexShrink: 0,
        marginRight: 16,
      }}>
        {field.label}
      </label>

      <div style={{ flexShrink: 0 }}>
        {field.type === 'string' && (
          <StringInput value={String(value)} onChange={onChange} />
        )}
        {field.type === 'number' && (
          <NumberInput
            value={Number(value)}
            onChange={onChange}
            min={(field as any).min}
            max={(field as any).max}
            step={(field as any).step}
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
        width: 200,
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

function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => {
        const n = Number(e.target.value)
        if (!isNaN(n)) onChange(n)
      }}
      style={{
        width: 120,
        height: 36,
        padding: '0 10px',
        border: 'none',
        borderRadius: 6,
        fontSize: 14,
        color: '#1a1a1a',
        background: '#F5F5F5',
        outline: 'none',
        textAlign: 'right',
      }}
    />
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

// Re-export FieldRow for use by DesignPanel
export { FieldRow }

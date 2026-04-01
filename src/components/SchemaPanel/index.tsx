import React from 'react'
import type { ComponentSchema, SchemaField } from 'site-builder-foundation'

/**
 * Schema Panel — auto-generated design controls.
 *
 * Reads the parsed schema and renders appropriate controls:
 *   string → text input
 *   number → slider + number input (respects min/max/step)
 *   color  → color picker (supports CSS custom properties)
 *   boolean → toggle switch
 *
 * This is the bridge between the code and the CMS — the schema
 * defines what controls appear, and edits here override the
 * component's default props in the preview.
 *
 * In the Figma designs, this panel isn't shown in the full-screen
 * IDE view — it may live in a collapsible sidebar or be accessible
 * via the settings icon in the FileTabBar.
 */

interface SchemaPanelProps {
  schema: ComponentSchema | null
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
}

export default function SchemaPanel({ schema, values, onChange }: SchemaPanelProps) {
  if (!schema) {
    return (
      <div style={{ padding: 16, color: '#999', fontSize: 13 }}>
        No schema detected. Export a <code>schema</code> object from your component to enable design controls.
      </div>
    )
  }

  const entries = Object.entries(schema) as [string, SchemaField][]

  return (
    <div style={{
      padding: '16px 27px',
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      fontSize: 13,
    }}>
      <div style={{
        fontSize: 11,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: '#999',
        marginBottom: 4,
      }}>
        Component Props
      </div>

      {entries.map(([key, field]) => (
        <SchemaFieldControl
          key={key}
          fieldKey={key}
          field={field}
          value={values[key] ?? field.defaultValue}
          onChange={(val) => onChange(key, val)}
        />
      ))}
    </div>
  )
}

function SchemaFieldControl({
  fieldKey,
  field,
  value,
  onChange,
}: {
  fieldKey: string
  field: SchemaField
  value: unknown
  onChange: (value: unknown) => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label style={{
        fontSize: 12,
        fontWeight: 500,
        color: '#666',
      }}>
        {field.label || fieldKey}
      </label>

      {(field.type === 'string' || (field.type as string) === 'image') && (
        <input
          type="text"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          style={inputStyle}
        />
      )}

      {(field.type as string) === 'select' && (
        <select
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...inputStyle, padding: '4px 8px' }}
        >
          {((field as any).options || []).map((opt: string) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )}

      {field.type === 'number' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="range"
            min={field.min}
            max={field.max}
            step={field.step}
            value={Number(value)}
            onChange={(e) => onChange(Number(e.target.value))}
            style={{ flex: 1 }}
          />
          <input
            type="number"
            min={field.min}
            max={field.max}
            step={field.step}
            value={Number(value)}
            onChange={(e) => onChange(Number(e.target.value))}
            style={{ ...inputStyle, width: 60, textAlign: 'right' }}
          />
        </div>
      )}

      {field.type === 'color' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="color"
            value={normalizeColorForPicker(String(value))}
            onChange={(e) => onChange(e.target.value)}
            style={{ width: 28, height: 28, padding: 0, border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer' }}
          />
          <input
            type="text"
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            style={{ ...inputStyle, flex: 1, fontFamily: 'monospace', fontSize: 11 }}
          />
        </div>
      )}

      {field.type === 'boolean' && (
        <button
          onClick={() => onChange(!value)}
          style={{
            width: 36,
            height: 20,
            borderRadius: 10,
            border: 'none',
            background: value ? '#1a1a1a' : '#ddd',
            cursor: 'pointer',
            position: 'relative',
          }}
        >
          <div style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            background: '#fff',
            position: 'absolute',
            top: 2,
            left: value ? 18 : 2,
            transition: 'left 0.15s ease',
          }} />
        </button>
      )}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '6px 8px',
  border: '1px solid #e0e0e0',
  borderRadius: 4,
  fontSize: 13,
  outline: 'none',
  background: '#fff',
  color: '#1a1a1a',
}

/**
 * Attempts to normalize CSS custom property references to a hex color
 * for the native color picker. Falls back to a neutral gray.
 */
function normalizeColorForPicker(value: string): string {
  if (value.startsWith('#') && (value.length === 4 || value.length === 7)) {
    return value
  }
  // CSS custom properties, gradients, etc. can't be shown in a color picker
  return '#cccccc'
}

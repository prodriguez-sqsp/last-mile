import React, { useState } from 'react'

/**
 * Theme-aware color picker — shared by ContentPanel and DesignPanel.
 *
 * Shows the site's 5-color palette as priority swatches. Selecting a swatch
 * sets the value to the corresponding CSS variable reference (e.g.
 * `hsl(var(--accent-hsl))`), keeping the field connected to the global theme.
 *
 * A text input + native color picker below allows custom overrides that
 * disconnect from the theme.
 */

/**
 * Maps palette indices to CSS variable references and theme token keys.
 * The 5 palette colors from ColorPack correspond to these theme tokens.
 */
const PALETTE_VARS = [
  { label: 'White',        cssVar: 'hsl(var(--white-hsl))',       key: '--white-hsl' },
  { label: 'Light Accent', cssVar: 'hsl(var(--lightaccent-hsl))', key: '--lightaccent-hsl' },
  { label: 'Accent',       cssVar: 'hsl(var(--accent-hsl))',      key: '--accent-hsl' },
  { label: 'Dark Accent',  cssVar: 'hsl(var(--darkaccent-hsl))',  key: '--darkaccent-hsl' },
  { label: 'Black',        cssVar: 'hsl(var(--black-hsl))',       key: '--black-hsl' },
]

interface ThemeColorPickerProps {
  value: string
  onChange: (value: string) => void
  themePalette: string[]  // 5 hex colors from userTheme.color.palette
}

export default function ThemeColorPicker({ value, onChange, themePalette }: ThemeColorPickerProps) {
  const [popoverOpen, setPopoverOpen] = useState(false)

  // Check if current value is linked to a theme token
  const linkedIndex = PALETTE_VARS.findIndex(p => value === p.cssVar)
  const isLinked = linkedIndex >= 0

  // Display color: use the palette hex if linked, otherwise try the raw value
  const displayColor = isLinked
    ? themePalette[linkedIndex] || '#ccc'
    : normalizeForDisplay(value)

  return (
    <div style={{ position: 'relative' }}>
      {/* Swatch button */}
      <button
        onClick={() => setPopoverOpen(!popoverOpen)}
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: isLinked
            ? '2px solid var(--rosetta-fg-default)'
            : '1px solid rgba(0,0,0,0.08)',
          background: displayColor,
          cursor: 'pointer',
          padding: 0,
          outline: 'none',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}
      />

      {popoverOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setPopoverOpen(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 100 }}
          />

          {/* Popover */}
          <div style={{
            position: 'absolute',
            right: 0,
            top: 42,
            zIndex: 101,
            background: '#fff',
            borderRadius: 10,
            boxShadow: '0 4px 20px rgba(0,0,0,0.14)',
            padding: 14,
            width: 220,
          }}>
            {/* Site palette swatches */}
            <div style={{
              fontSize: 11,
              fontWeight: 500,
              color: '#999',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: 8,
            }}>
              Site Palette
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
              {themePalette.map((hex, i) => {
                const paletteVar = PALETTE_VARS[i]
                const isSelected = value === paletteVar?.cssVar
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (paletteVar) onChange(paletteVar.cssVar)
                    }}
                    title={paletteVar?.label}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      border: isSelected
                        ? '2px solid #1a1a1a'
                        : '1px solid rgba(0,0,0,0.1)',
                      background: hex,
                      cursor: 'pointer',
                      padding: 0,
                      outline: 'none',
                      transition: 'transform 0.1s ease',
                      transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                    }}
                  />
                )
              })}
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: '#E8E8E8', marginBottom: 12 }} />

            {/* Custom color */}
            <div style={{
              fontSize: 11,
              fontWeight: 500,
              color: '#999',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: 8,
            }}>
              Custom
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="color"
                value={normalizeForPicker(value, themePalette)}
                onChange={(e) => onChange(e.target.value)}
                style={{
                  width: 32,
                  height: 32,
                  border: '1px solid #e0e0e0',
                  borderRadius: 6,
                  padding: 0,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              />
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                style={{
                  flex: 1,
                  height: 32,
                  padding: '0 8px',
                  border: '1px solid #e0e0e0',
                  borderRadius: 6,
                  fontSize: 12,
                  fontFamily: 'monospace',
                  color: '#1a1a1a',
                  outline: 'none',
                }}
              />
            </div>

            {/* Theme link indicator */}
            {isLinked && (
              <div style={{
                marginTop: 10,
                fontSize: 11,
                color: '#666',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}>
                <LinkIcon />
                Linked to {PALETTE_VARS[linkedIndex].label}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function LinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
      <path d="M5 7l2-2" />
      <path d="M3.5 6.5L2 8a1.5 1.5 0 002 2l1.5-1.5" />
      <path d="M8.5 5.5L10 4a1.5 1.5 0 00-2-2L6.5 3.5" />
    </svg>
  )
}

/**
 * For the native color picker — needs a hex value.
 * If the current value is a theme variable, resolve it from the palette.
 */
function normalizeForPicker(value: string, palette: string[]): string {
  const linkedIdx = PALETTE_VARS.findIndex(p => value === p.cssVar)
  if (linkedIdx >= 0 && palette[linkedIdx]) return palette[linkedIdx]
  if (value.startsWith('#') && (value.length === 4 || value.length === 7)) return value
  return '#cccccc'
}

/**
 * For the swatch display — resolves gradients and vars to a displayable value.
 */
function normalizeForDisplay(value: string): string {
  if (value.includes('gradient')) return value
  if (value.startsWith('#')) return value
  if (value.startsWith('rgb')) return value
  if (value.startsWith('hsl') && !value.includes('var(')) return value
  return '#cccccc'
}

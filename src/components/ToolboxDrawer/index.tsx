import React, { useEffect, useRef, useState } from 'react'

/**
 * Toolbox Drawer — dropdown menu for the "+" (Add) action on the editor toolbar.
 *
 * Matches the Figma spec (node 415:4990):
 *   - White rounded-corner card with shadow
 *   - "CODE BLOCK PRO" label header
 *   - "Add a file", "Add a folder" items (separated by border from last item)
 *   - "Create new component" item
 */

interface ToolboxDrawerProps {
  isExiting?: boolean
  onAddFile: () => void
  onAddFolder: () => void
  onCreateComponent: () => void
  onClose: () => void
}

export default function ToolboxDrawer({
  isExiting,
  onAddFile,
  onAddFolder,
  onCreateComponent,
  onClose,
}: ToolboxDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null)
  const [focusIndex, setFocusIndex] = useState(-1)
  const items = useRef([onAddFile, onAddFolder, onCreateComponent])

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    // Delay listener so the triggering click doesn't immediately close
    const raf = requestAnimationFrame(() => {
      document.addEventListener('mousedown', handleClick)
    })
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousedown', handleClick)
    }
  }, [onClose])

  // Keyboard nav
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setFocusIndex(i => Math.min(i + 1, 2))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setFocusIndex(i => Math.max(i - 1, 0))
      }
      if (e.key === 'Enter' && focusIndex >= 0) {
        items.current[focusIndex]()
        onClose()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose, focusIndex])

  const menuItems: { label: string; action: () => void; border?: boolean }[] = [
    { label: 'Add a file', action: onAddFile },
    { label: 'Add a folder', action: onAddFolder, border: true },
    { label: 'Create new component', action: onCreateComponent },
  ]

  return (
    <div
      ref={drawerRef}
      role="menu"
      style={{
        position: 'absolute',
        top: 50,
        right: 47,
        zIndex: 100,
        whiteSpace: 'nowrap',
        background: '#FFFFFF',
        borderRadius: 8,
        boxShadow: '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 6px 24px 0px rgba(0,0,0,0.12)',
        overflow: 'hidden',
        padding: '6px 0',
        opacity: isExiting ? 0 : 1,
        transform: isExiting ? 'scale(0.97) translateY(-4px)' : 'scale(1) translateY(0)',
        transformOrigin: 'top right',
        transition: 'opacity 0.12s ease, transform 0.12s ease',
        animation: isExiting ? undefined : 'toolbox-drawer-in 0.15s ease',
      }}
    >
      {/* Label */}
      <div style={{
        padding: '8px 16px 4px 11px',
        fontSize: 9.75,
        fontWeight: 500,
        lineHeight: '16px',
        letterSpacing: 0.75,
        color: '#666666',
        textTransform: 'uppercase',
      }}>
        maskMorph
      </div>

      {/* Menu items */}
      {menuItems.map((item, idx) => (
        <ToolboxItem
          key={item.label}
          label={item.label}
          isFocused={focusIndex === idx}
          hasBorderBottom={item.border}
          onMouseEnter={() => setFocusIndex(idx)}
          onMouseLeave={() => setFocusIndex(-1)}
          onClick={() => {
            item.action()
            onClose()
          }}
        />
      ))}

      <style>{`
        @keyframes toolbox-drawer-in {
          from { opacity: 0; transform: scale(0.97) translateY(-4px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  )
}

function ToolboxItem({
  label,
  isFocused,
  hasBorderBottom,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: {
  label: string
  isFocused: boolean
  hasBorderBottom?: boolean
  onMouseEnter: () => void
  onMouseLeave: () => void
  onClick: () => void
}) {
  return (
    <button
      role="menuitem"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        width: '100%',
        padding: '11px 16px 11px 11px',
        background: isFocused ? '#F5F5F5' : '#FFFFFF',
        border: 'none',
        borderBottom: hasBorderBottom ? '1px solid #E7E7E7' : 'none',
        color: '#0E0E0E',
        fontSize: 14,
        fontWeight: 400,
        lineHeight: '22px',
        letterSpacing: 0,
        fontFamily: 'inherit',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'background 0.1s ease',
      }}
    >
      {label}
    </button>
  )
}

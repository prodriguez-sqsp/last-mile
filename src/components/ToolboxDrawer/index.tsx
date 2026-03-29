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

interface ToolboxMenuItem {
  label: string
  action: () => void
  icon?: React.ReactNode
  border?: boolean
}

interface ToolboxDrawerProps {
  isExiting?: boolean
  onAddFile?: () => void
  onAddFolder?: () => void
  onCreateComponent?: () => void
  items?: ToolboxMenuItem[]
  label?: string
  onClose: () => void
  style?: React.CSSProperties
  /** 'top' = drops down from above (default), 'bottom' = slides up from below */
  origin?: 'top' | 'bottom'
}

export default function ToolboxDrawer({
  isExiting,
  onAddFile,
  onAddFolder,
  onCreateComponent,
  items: itemsProp,
  label = 'maskMorph',
  onClose,
  style: styleProp,
  origin = 'top',
}: ToolboxDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null)
  const [focusIndex, setFocusIndex] = useState(-1)

  const menuItems: ToolboxMenuItem[] = itemsProp ?? [
    { label: 'Add a file', action: onAddFile! },
    { label: 'Add a folder', action: onAddFolder!, border: true },
    { label: 'Create new component', action: onCreateComponent! },
  ]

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
        setFocusIndex(i => Math.min(i + 1, menuItems.length - 1))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setFocusIndex(i => Math.max(i - 1, 0))
      }
      if (e.key === 'Enter' && focusIndex >= 0) {
        menuItems[focusIndex].action()
        onClose()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose, focusIndex, menuItems])

  return (
    <div
      ref={drawerRef}
      role="menu"
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        top: 50,
        left: 11,
        zIndex: 100,
        whiteSpace: 'nowrap',
        background: '#FFFFFF',
        borderRadius: 11,
        boxShadow: '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 6px 24px 0px rgba(0,0,0,0.12)',
        overflow: 'hidden',
        padding: '5px',
        opacity: isExiting ? 0 : 1,
        transform: isExiting
          ? `scale(0.97) translateY(${origin === 'bottom' ? '6px' : '-4px'})`
          : 'scale(1) translateY(0)',
        transformOrigin: origin === 'bottom' ? 'bottom center' : 'top left',
        transition: 'opacity 0.12s ease, transform 0.12s ease',
        animation: isExiting ? undefined : `toolbox-drawer-in-${origin} 0.15s ease`,
        ...styleProp,
      }}
    >
      {/* Label */}
      <div style={{
        padding: '6px 11px 4px',
        fontSize: 9.75,
        fontWeight: 500,
        lineHeight: '16px',
        letterSpacing: 0.75,
        color: '#666666',
        textTransform: 'uppercase',
      }}>
        {label}
      </div>

      {/* Menu items */}
      {menuItems.map((item, idx) => (
        <React.Fragment key={item.label}>
          <ToolboxItem
            label={item.label}
            icon={item.icon}
            isFocused={focusIndex === idx}
            hasBorderBottom={false}
            onMouseEnter={() => setFocusIndex(idx)}
            onMouseLeave={() => setFocusIndex(-1)}
            onClick={() => {
              item.action()
              onClose()
            }}
          />
          {item.border && <div style={{ height: 1, background: '#E7E7E7', margin: '3px 0' }} />}
        </React.Fragment>
      ))}

      <style>{`
        @keyframes toolbox-drawer-in-top {
          from { opacity: 0; transform: scale(0.97) translateY(-4px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes toolbox-drawer-in-bottom {
          from { opacity: 0; transform: scale(0.97) translateY(6px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  )
}

function ToolboxItem({
  label,
  icon,
  isFocused,
  hasBorderBottom,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: {
  label: string
  icon?: React.ReactNode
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
        padding: '9px 12px',
        background: isFocused ? '#F0F0F0' : 'transparent',
        borderRadius: 7,
        border: 'none',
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
      {icon && <span style={{ display: 'flex', alignItems: 'center', color: '#666666' }}>{icon}</span>}
      {label}
    </button>
  )
}

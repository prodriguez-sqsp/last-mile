import React, { useEffect, useRef, useState } from 'react'
import { FaRegImages } from 'react-icons/fa'
import { FiGrid } from 'react-icons/fi'
import { CgShoppingCart } from 'react-icons/cg'

interface AddSectionMenuProps {
  anchorX: number
  anchorY: number
  isExiting: boolean
  onAssetLibrary: () => void
  onCustomCollection: () => void
  onStoreInventory: () => void
  onClose: () => void
}

const menuItems = [
  { key: 'asset-library', label: 'Asset library', Icon: FaRegImages },
  { key: 'custom-collection', label: 'Custom collection', Icon: FiGrid },
  { key: 'store-inventory', label: 'Store inventory', Icon: CgShoppingCart },
] as const

export default function AddSectionMenu({
  anchorX,
  anchorY,
  isExiting,
  onAssetLibrary,
  onCustomCollection,
  onStoreInventory,
  onClose,
}: AddSectionMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [focusIndex, setFocusIndex] = useState(-1)
  const actions = useRef([onAssetLibrary, onCustomCollection, onStoreInventory])

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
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
        actions.current[focusIndex]()
        onClose()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose, focusIndex])

  return (
    <div
      ref={menuRef}
      role="menu"
      style={{
        position: 'fixed',
        left: anchorX,
        bottom: window.innerHeight - anchorY + 12,
        zIndex: 99998,
        whiteSpace: 'nowrap',
        background: 'rgba(17, 17, 17, 0.94)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRadius: 12,
        boxShadow: '0 8px 32px rgba(0,0,0,0.28), 0 0 1px rgba(0,0,0,0.12)',
        overflow: 'hidden',
        padding: '6px 0',
        opacity: isExiting ? 0 : 1,
        transform: isExiting
          ? 'translateX(-50%) scale(0.97) translateY(4px)'
          : 'translateX(-50%)',
        transition: isExiting
          ? 'opacity 0.12s ease, transform 0.12s ease'
          : undefined,
        animation: isExiting ? undefined : 'addsection-menu-in 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {menuItems.map((item, idx) => (
        <AddSectionMenuItem
          key={item.key}
          label={item.label}
          Icon={item.Icon}
          isFocused={focusIndex === idx}
          delayIndex={idx}
          isExiting={isExiting}
          onMouseEnter={() => setFocusIndex(idx)}
          onMouseLeave={() => setFocusIndex(-1)}
          onClick={() => {
            actions.current[idx]()
            onClose()
          }}
        />
      ))}

      <style>{`
        @keyframes addsection-menu-in {
          from { opacity: 0; transform: translateX(-50%) scale(0.96) translateY(8px); filter: blur(4px); }
          to   { opacity: 1; transform: translateX(-50%) scale(1) translateY(0); filter: blur(0); }
        }
        @keyframes addsection-item-in {
          from { opacity: 0; transform: translateX(12px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  )
}

function AddSectionMenuItem({
  label,
  Icon,
  isFocused,
  delayIndex,
  isExiting,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: {
  label: string
  Icon: React.ComponentType<{ size?: number; color?: string }>
  isFocused: boolean
  delayIndex: number
  isExiting: boolean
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
        padding: '11px 16px 11px 14px',
        background: isFocused ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
        border: 'none',
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 400,
        lineHeight: '22px',
        fontFamily: 'inherit',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'background 0.1s ease',
        animation: isExiting ? undefined : `addsection-item-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) ${delayIndex * 0.04}s both`,
      }}
    >
      <Icon size={16} color={isFocused ? '#FFFFFF' : 'rgba(255,255,255,0.7)'} />
      {label}
    </button>
  )
}

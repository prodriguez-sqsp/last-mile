import React, { useRef, useEffect, useState, useCallback } from 'react'
import Editor, { OnMount } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import type { ComponentFile } from 'site-builder-foundation'
import { AnimatedSearchIcon, getRosettaTheme, rosettaLight, rosettaDark, hex, usePanelDrag, Tooltip, useTooltip, PlusIcon, CodeIcon } from 'site-builder-foundation'
import AddressBarDropdown from '../AddressBarDropdown'
import ToolboxDrawer from '../ToolboxDrawer'
import type { TabbedComponentSchema, ContainerStyles } from '../../types/schema-extensions'
import { DEFAULT_CONTAINER_STYLES } from '../../types/schema-extensions'
import ContentPanel from '../ContentPanel'
import DesignPanel from '../DesignPanel'
import type { SectionTheme, SectionThemeId } from 'site-builder-foundation'

/**
 * IDE Panel — unified floating/docked code editor panel.
 *
 * ONE component positioned at top:0 left:0 with all positioning via translate3d(x,y,0).
 * Snap changes a CSS class + transform target. CSS transitions animate the panel
 * to dock position. Height transitions from 500px to full-height.
 *
 * Hover behavior: hovering the top of the panel causes it to GROW UPWARD,
 * revealing a drag handle area with a pill indicator and snap-to-left/right hints.
 * Moving the cursor to the top-left or top-right corners shows snap indicators.
 */

// ── Figma icon assets ───────────────────────────────────────────────────────

const ICON = {
  searchGlyph:   '/assets/search-glyph.svg',
  chevronDown:   '/assets/chevron-down-ide.svg',
  rotate:        '/assets/rotate.svg',
  plus:          '/assets/plus.svg',
  expand:        '/assets/expand.svg',
  clockHistory:  '/assets/clock-history.svg',
  folder:        '/assets/folder.svg',
}

// ── Constants ────────────────────────────────────────────────────────────────

const PANEL_W_CODE = 575
const PANEL_W_SCHEMA = 320
const PANEL_FLOATING_H = 500
const PANEL_MARGIN = 11
const HANDLE_AREA_H = 17 // height of the revealed drag-handle area (center hover)
const HANDLE_AREA_SNAP_H = 28 // height when snap hint is active (corner hover)

// ── Types ────────────────────────────────────────────────────────────────────

type PanelState = 'floating' | 'snapped-left' | 'snapped-right'

type ActiveView = 'schema' | 'code'
type ActiveTab = 'content' | 'design'

interface IDEPanelProps {
  code: string
  componentName: string
  fileName: string
  activeLanguage?: string
  files?: ComponentFile[]
  activeFileId?: string
  onSelectFile?: (fileId: string) => void
  isExiting?: boolean
  darkMode?: boolean
  onToggleDarkMode?: () => void
  containerRef: React.RefObject<HTMLDivElement | null>
  blockRef?: React.RefObject<HTMLDivElement | null>
  onDismiss: () => void
  onCodeChange: (code: string) => void
  onPanelStateChange?: (state: PanelState) => void
  onPanelWidthChange?: (width: number) => void
  onAddFile?: (name: string) => void
  onReload?: () => void
  schema?: TabbedComponentSchema | null
  schemaValues?: Record<string, unknown>
  onSchemaChange?: (key: string, value: unknown) => void
  containerStyles?: ContainerStyles
  onContainerStyleChange?: (partial: Partial<ContainerStyles>) => void
  componentTitle?: string
  defaultView?: ActiveView
  /** Initial Content/Design tab. Resolved by the parent from per-section
   *  tab memory (with expiry). Falls back to 'content' if not provided. */
  initialActiveTab?: ActiveTab
  /** Fires every time the user switches tabs. Parent uses this to update
   *  per-section tab memory so close/reopen restores the last tab. */
  onTabChange?: (tab: ActiveTab) => void
  onRequestSchema?: () => void
  isGeneratedSection?: boolean
  themePalette?: string[]
  isSchemaLoading?: boolean
  extraProjects?: Array<{ id: string; name: string; fileId: string; color?: string; htmlContent?: string }>
  // ── Color theme control (Design tab) ──
  sitePalette?: string[]
  sectionThemeId?: SectionThemeId | null
  themesInUse?: SectionThemeId[]
  sectionThemes?: readonly SectionTheme[]
  onSectionThemeChange?: (themeId: SectionThemeId) => void
}

// ── Position helpers ─────────────────────────────────────────────────────────

const MODAL_GAP = 22 // desired gap between modal and block, and modal and viewport edge

function getFloatingPosition(
  cw: number,
  ch: number,
  blockRect?: { left: number; top: number; height: number } | null,
  panelW = PANEL_W_CODE,
  isGeneratedSection = false,
): { x: number; y: number } {
  // Vertical positioning depends on context:
  // - Generated sections: below the Edit Section FAB (top: 14 + height: 40 + gap: 8 = 62px)
  // - Hero/code blocks: centered vertically on the block
  const y = blockRect
    ? isGeneratedSection
      ? Math.max(0, Math.min(blockRect.top + 62, ch - PANEL_FLOATING_H))
      : Math.max(0, Math.min(blockRect.top + blockRect.height / 2 - PANEL_FLOATING_H / 2, ch - PANEL_FLOATING_H))
    : Math.max(0, (ch * 0.55 + 10) - PANEL_FLOATING_H / 2)

  if (!blockRect) {
    // Fallback when no block rect available
    const x = cw - cw * 0.09 - 588 - panelW
    return { x: Math.max(0, x), y }
  }

  // Horizontal: try to place modal MODAL_GAP px to the left of the block
  const idealX = blockRect.left - MODAL_GAP - panelW
  const leftEdgeSpace = idealX

  if (leftEdgeSpace >= MODAL_GAP) {
    // Enough room to the left: 22px from viewport edge and 22px from block
    return { x: idealX, y }
  }

  // Not enough room to the left — try right-aligned (inside the block, inset from right edge)
  // This handles full-width generated sections where blockRect.left ≈ 0
  const rightAlignedX = cw - panelW - MODAL_GAP
  if (rightAlignedX >= 0) {
    return { x: rightAlignedX, y }
  }

  // Last resort — pin to left edge
  return { x: PANEL_MARGIN, y }
}

function getSnappedPosition(side: 'left' | 'right', cw: number, panelW = PANEL_W_CODE): { x: number; y: number } {
  return {
    x: side === 'left' ? PANEL_MARGIN : cw - panelW - PANEL_MARGIN,
    y: PANEL_MARGIN + HANDLE_AREA_SNAP_H,
  }
}

// ── Main component ──────────────────────────────────────────────────────────

export default function IDEPanel({
  code,
  componentName,
  fileName,
  activeLanguage = 'typescript',
  files,
  activeFileId,
  onSelectFile,
  isExiting = false,
  darkMode = false,
  onToggleDarkMode,
  containerRef,
  blockRef,
  onDismiss,
  onCodeChange,
  onPanelStateChange,
  onPanelWidthChange,
  onAddFile,
  onReload,
  schema = null,
  schemaValues = {},
  onSchemaChange,
  containerStyles,
  onContainerStyleChange,
  componentTitle = 'Code Canvas',
  defaultView = 'schema',
  initialActiveTab = 'content',
  onTabChange,
  onRequestSchema,
  isGeneratedSection = false,
  themePalette = [],
  isSchemaLoading = false,
  extraProjects = [],
  sitePalette,
  sectionThemeId = null,
  themesInUse = [],
  sectionThemes,
  onSectionThemeChange,
}: IDEPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [panelState, setPanelState] = useState<PanelState>('floating')
  const [isEntering, setIsEntering] = useState(true)
  const [addressBarHovered, setAddressBarHovered] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [isDropdownExiting, setIsDropdownExiting] = useState(false)
  const [toolboxOpen, setToolboxOpen] = useState(false)
  const [isToolboxExiting, setIsToolboxExiting] = useState(false)
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 })
  const [activeView, setActiveView] = useState<ActiveView>(defaultView)
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialActiveTab)
  const panelW = activeView === 'code' ? PANEL_W_CODE : PANEL_W_SCHEMA

  // Switch view — Web Animations API guarantees transform+width are frame-synced.
  const switchView = useCallback((view: ActiveView) => {
    const oldW = activeView === 'code' ? PANEL_W_CODE : PANEL_W_SCHEMA
    const newW = view === 'code' ? PANEL_W_CODE : PANEL_W_SCHEMA
    const el = panelRef.current

    if (el && oldW !== newW) {
      let oldX: number, oldY: number, newX: number, newY: number

      if (panelState === 'floating') {
        oldX = basePosition.current.x
        oldY = basePosition.current.y
        newX = Math.max(0, oldX + (oldW - newW))
        newY = oldY
        basePosition.current = { x: newX, y: newY }
      } else {
        const side = panelState === 'snapped-left' ? 'left' : 'right'
        const oldPos = getSnappedPosition(side, containerSize.w, oldW)
        const newPos = getSnappedPosition(side, containerSize.w, newW)
        oldX = oldPos.x; oldY = oldPos.y
        newX = newPos.x; newY = newPos.y
      }

      // Kill CSS transitions so React's re-render doesn't fight the animation
      el.style.transition = 'none'

      // Single animation = both properties interpolated on the same frame
      const anim = el.animate(
        [
          { width: `${oldW}px`, transform: `translate3d(${oldX}px, ${oldY}px, 0)` },
          { width: `${newW}px`, transform: `translate3d(${newX}px, ${newY}px, 0)` },
        ],
        { duration: 350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
      anim.onfinish = () => { el.style.transition = '' }
    }

    setActiveView(view)
  }, [activeView, panelState, containerSize.w])

  const handleAddressBarClick = useCallback(() => {
    if (dropdownOpen) {
      // Start exit animation
      setIsDropdownExiting(true)
      setTimeout(() => {
        setDropdownOpen(false)
        setIsDropdownExiting(false)
      }, 130)
    } else {
      setDropdownOpen(true)
    }
  }, [dropdownOpen])

  const handleDropdownClose = useCallback(() => {
    setIsDropdownExiting(true)
    setTimeout(() => {
      setDropdownOpen(false)
      setIsDropdownExiting(false)
    }, 130)
  }, [])

  const handleToolboxToggle = useCallback(() => {
    if (toolboxOpen) {
      setIsToolboxExiting(true)
      setTimeout(() => {
        setToolboxOpen(false)
        setIsToolboxExiting(false)
      }, 120)
    } else {
      setToolboxOpen(true)
    }
  }, [toolboxOpen])

  const handleToolboxClose = useCallback(() => {
    setIsToolboxExiting(true)
    setTimeout(() => {
      setToolboxOpen(false)
      setIsToolboxExiting(false)
    }, 120)
  }, [])

  const isSnapped = panelState !== 'floating'

  // Initialize container size + ResizeObserver
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      setContainerSize({ w: rect.width, h: rect.height })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [containerRef])

  // Get block rect relative to the container
  const getBlockRect = useCallback(() => {
    const container = containerRef.current
    const block = blockRef?.current
    if (!container || !block) return null
    const cRect = container.getBoundingClientRect()
    const bRect = block.getBoundingClientRect()
    return {
      left: bRect.left - cRect.left,
      top: bRect.top - cRect.top,
      height: bRect.height,
    }
  }, [containerRef, blockRef])

  // Base position ref — persists across drags, updated on drop.
  // Compute initial position eagerly from containerRef so first render
  // is already at the correct location (avoids flash at 0,0).
  const initPos = (() => {
    const el = containerRef.current
    if (el) {
      const rect = el.getBoundingClientRect()
      return getFloatingPosition(rect.width, rect.height, getBlockRect(), panelW, isGeneratedSection)
    }
    return { x: 0, y: 0 }
  })()
  const basePosition = useRef<{ x: number; y: number }>(initPos)

  // Update base position when container size becomes known (handles late mount)
  const hasInitialized = useRef(initPos.x !== 0 || initPos.y !== 0)
  useEffect(() => {
    if (containerSize.w > 0 && containerSize.h > 0 && !hasInitialized.current) {
      hasInitialized.current = true
      const pos = getFloatingPosition(containerSize.w, containerSize.h, getBlockRect(), panelW, isGeneratedSection)
      basePosition.current = pos
    }
  }, [containerSize.w, containerSize.h, getBlockRect, panelW])

  // Enter animation timeout
  useEffect(() => {
    const id = setTimeout(() => setIsEntering(false), 220)
    return () => clearTimeout(id)
  }, [])

  // Notify parent of panel state changes
  useEffect(() => {
    onPanelStateChange?.(panelState)
  }, [panelState, onPanelStateChange])

  // Notify parent of panel width changes
  useEffect(() => {
    onPanelWidthChange?.(panelW)
  }, [panelW, onPanelWidthChange])

  const handleSnap = useCallback((side: 'left' | 'right') => {
    const newState: PanelState = side === 'left' ? 'snapped-left' : 'snapped-right'
    setPanelState(newState)
  }, [])

  const handleUnsnap = useCallback(() => {
    setPanelState('floating')
  }, [])

  const {
    position,
    isDragging,
    isUnsnapping,
    snapHint,
    isExpanded,
    snapBarPosition,
    dragRegionProps,
    hoverZoneProps,
  } = usePanelDrag({
    panelRef,
    containerSize,
    panelState,
    basePosition,
    onSnap: handleSnap,
    onUnsnap: handleUnsnap,
    enabled: !isExiting && !dropdownOpen,
    panelWidth: panelW,
  })

  // During unsnapping transition, keep snapped layout to prevent content jumps
  const isVisuallySnapped = isSnapped || isUnsnapping

  // Compute the target transform
  let targetPos: { x: number; y: number }
  if (isDragging) {
    targetPos = position
  } else if (isSnapped) {
    const side = panelState === 'snapped-left' ? 'left' : 'right'
    targetPos = getSnappedPosition(side, containerSize.w, panelW)
  } else {
    targetPos = basePosition.current
  }

  // Top growth: how much the panel extends upward on hover/snap
  // When snapped, always show the drag indicator (HANDLE_AREA_H is default)
  // When dragging, keep the handle area visible at its base height
  const topGrowth = (isSnapped || isExpanded || isDragging)
    ? (snapHint && !isDragging ? HANDLE_AREA_SNAP_H : HANDLE_AREA_H)
    : 0
  // Additional 11px bottom growth when snap hint is active
  const bottomGrowth = (isExpanded && !isDragging && snapHint) ? 11 : 0
  // Height: snapped = full container minus margins, floating = 500 + top/bottom growth
  const panelH = isSnapped && !isDragging
    ? containerSize.h - (PANEL_MARGIN + HANDLE_AREA_SNAP_H) * 2 + 22 + topGrowth + bottomGrowth
    : PANEL_FLOATING_H + topGrowth + bottomGrowth

  // Border radius: snapped = 8, floating = 11
  const borderRadius = isSnapped && !isDragging ? 8 : 11

  // Shadow: dragging = highest, snapped = medium, floating = lowest
  const boxShadow = isDragging
    ? 'var(--shadows-400)'
    : isSnapped
      ? 'var(--shadows-300)'
      : 'var(--shadows-100)'

  // Transform origin for scale animation
  const transformOrigin = panelState === 'snapped-right' ? 'left center' : 'right center'

  // CSS classes for transition control
  // During unsnapping, use is-unsnapping (keeps transitions) instead of is-dragging (kills them)
  const panelClasses = [
    'unified-panel',
    isDragging && !isUnsnapping ? 'is-dragging' : '',
    isUnsnapping ? 'is-unsnapping' : '',
    isSnapped && !isDragging ? 'is-snapped' : '',
    isExpanded && !isDragging ? 'is-expanded' : '',
  ].filter(Boolean).join(' ')

  const scalerClasses = [
    'panel-scaler',
    isEntering ? 'is-entering' : '',
    isExiting ? 'is-exiting' : '',
  ].filter(Boolean).join(' ')

  const handleSnapClick = (side: 'left' | 'right') => {
    handleSnap(side)
  }

  const spawnConfetti = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    for (let i = 0; i < 24; i++) {
      const dot = document.createElement('div')
      dot.style.cssText = `position:fixed;width:6px;height:6px;border-radius:1px;background:#0E0E0E;pointer-events:none;z-index:9999;left:${cx}px;top:${cy}px;`
      document.body.appendChild(dot)
      const angle = Math.random() * Math.PI * 2
      const v = 60 + Math.random() * 120
      const vx = Math.cos(angle) * v
      const vy = Math.sin(angle) * v - 40
      const dur = 800 + Math.random() * 400
      dot.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${vx}px,${vy}px) scale(0)`, opacity: 0 },
      ], { duration: dur, easing: 'cubic-bezier(0,0.5,0.5,1)', fill: 'forwards' })
      setTimeout(() => dot.remove(), dur + 50)
    }
  }

  return (
    <div
      ref={panelRef}
      className={panelClasses}
      data-theme="light"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: panelW,
        zIndex: 10,
        transform: `translate3d(${targetPos.x}px, ${targetPos.y}px, 0)`,
        willChange: isDragging ? 'transform' : undefined,
      }}
    >
      {/* ── Hover entry strip — top edge of panel, enter-only (no leave) ── */}
      <div
        onMouseEnter={hoverZoneProps.onMouseEnter}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          zIndex: 5,
        }}
      />

      {/* ── Scaler (enter/exit animation layer) ── */}
      <div
        className={scalerClasses}
        style={{ transformOrigin, position: 'relative', display: 'flex', flexDirection: 'column' }}
      >
        {/* ── Panel box (clipped content container) ── */}
        <div
          className="panel-box"
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            height: panelH,
            marginTop: -topGrowth,
            overflow: 'hidden',
            borderRadius,
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow,
          }}
        >
          {/* ── Handle area — sits in the top growth space ── */}
          <HandleArea
            isExpanded={isExpanded || isDragging || isSnapped}
            isDragging={isDragging}
            snapHint={snapHint}
            snapBarPosition={snapBarPosition}
            onSnapClick={handleSnapClick}
            topGrowth={topGrowth}
            hoverZoneProps={hoverZoneProps}
            dragRegionProps={dragRegionProps}
            panelState={panelState}
          />

          {/* ── Header — switches between schema tabs and code address bar ── */}
          <div
            onMouseEnter={hoverZoneProps.onMouseEnter}
            onMouseLeave={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              if (e.clientY > rect.bottom - 2) {
                hoverZoneProps.onMouseLeave()
              }
            }}
            style={{
              height: 55,
              position: 'relative',
              flexShrink: 0,
              zIndex: 6,
              background: 'var(--rosetta-bg-base)',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {activeView === 'schema' ? (
              /* Schema view: Content | Design tabs + code toggle */
              <>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 0 0 11px' }}>
                  <SchemaTabBar
                    activeTab={activeTab}
                    onTabChange={(tab) => { setActiveTab(tab); onTabChange?.(tab) }}
                  />
                </div>
                <div style={{ padding: '0 11px 0 0', flexShrink: 0 }}>
                  <HeaderBtn
                    onClick={() => { switchView('code'); setDropdownOpen(false) }}
                    title="Show code"
                    active={false}
                  >
                    <CodeToggleIcon muted />
                  </HeaderBtn>
                </div>
              </>
            ) : (
              /* Code view: history + address bar + code toggle (active) */
              <>
                <div style={{ padding: '0 0 0 11px', flexShrink: 0 }}>
                  <HeaderBtn onClick={handleToolboxToggle} title={toolboxOpen ? undefined : 'Add'} active={toolboxOpen}>
                    <PlusIcon style={{ width: 16, height: 16 }} />
                  </HeaderBtn>
                </div>

                <div style={{
                  flex: 1,
                  minWidth: 0,
                  padding: '0 11px',
                  pointerEvents: !files || dropdownOpen ? 'none' : 'auto',
                }}>
                  <div
                    onClick={files ? handleAddressBarClick : undefined}
                    onMouseEnter={files ? () => setAddressBarHovered(true) : undefined}
                    onMouseLeave={files ? () => setAddressBarHovered(false) : undefined}
                    style={{
                    height: 36,
                    border: `1px solid ${(dropdownOpen && !isDropdownExiting) ? 'transparent' : 'var(--rosetta-border-default)'}`,
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 11px',
                    background: (dropdownOpen && !isDropdownExiting)
                      ? 'transparent'
                      : addressBarHovered
                        ? 'var(--rosetta-bg-inset)'
                        : 'var(--rosetta-bg-base)',
                    cursor: files ? 'pointer' : 'default',
                    transition: 'background 0.6s ease, border-color 0.6s ease',
                  }}>
                    <div style={{ width: 22, height: 22, flexShrink: 0 }} />
                    <div style={{
                      flex: 1,
                      textAlign: 'center',
                      fontSize: 'var(--text-body-font-size)',
                      lineHeight: 'var(--text-body-line-height)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: addressBarHovered ? 'var(--rosetta-fg-default)' : 'var(--rosetta-fg-muted)',
                      padding: '0 4px',
                      opacity: (dropdownOpen && !isDropdownExiting) ? 0 : 1,
                      transition: 'color 0.15s ease, opacity 0.08s ease',
                    }}>
                      <span style={{ fontWeight: 400 }}>{componentName} </span>
                      <span style={{ fontWeight: 400 }}>/ {fileName}</span>
                    </div>
                    <div style={{
                      width: 22,
                      height: 22,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      opacity: (dropdownOpen && !isDropdownExiting) ? 0 : files ? 1 : 0,
                      transition: 'opacity 0.08s ease',
                    }}>
                      <img src={ICON.chevronDown} alt="" style={{ width: 10, height: 7.5 }} />
                    </div>
                  </div>
                </div>

                <div style={{ padding: '0 11px 0 0', flexShrink: 0 }}>
                  <HeaderBtn
                    onClick={() => { switchView('schema'); handleDropdownClose(); onRequestSchema?.() }}
                    title="Show controls"
                    active={true}
                  >
                    <CodeToggleIcon />
                  </HeaderBtn>
                </div>
              </>
            )}
          </div>

          {/* ── Content area — conditionally shows schema panels or code editor ── */}
          {activeView === 'code' ? (
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              background: 'var(--rosetta-bg-base)',
              padding: '0 6px 6px',
            }}>
              {isSchemaLoading && !code ? (
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999',
                  fontSize: 'var(--text-body-font-size)',
                  lineHeight: 'var(--text-body-line-height)',
                  borderRadius: Math.max(borderRadius - 6, 4),
                  border: '1px solid var(--rosetta-border-default)',
                }}>
                  Generating component...
                </div>
              ) : (
                <FloatingActionPill
                  code={code}
                  onCodeChange={onCodeChange}
                  activeLanguage={activeLanguage}
                  darkMode={darkMode}
                  onToggleDarkMode={onToggleDarkMode}
                  onReload={onReload}
                  borderRadius={Math.max(borderRadius - 6, 4)}
                />
              )}
            </div>
          ) : (
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              background: 'var(--rosetta-bg-base)',
              overflow: 'auto',
            }}>
              {activeTab === 'content' ? (
                <ContentPanel
                  schema={schema}
                  values={schemaValues}
                  onChange={(key, val) => onSchemaChange?.(key, val)}
                  componentTitle={componentTitle}
                  themePalette={themePalette}
                  isLoading={isSchemaLoading}
                />
              ) : (
                <DesignPanel
                  schema={schema}
                  values={schemaValues}
                  onChange={(key, val) => onSchemaChange?.(key, val)}
                  containerStyles={containerStyles ?? DEFAULT_CONTAINER_STYLES}
                  onContainerStyleChange={(partial) => onContainerStyleChange?.(partial)}
                  themePalette={themePalette}
                  componentTitle={componentTitle}
                  sitePalette={sitePalette}
                  sectionThemeId={sectionThemeId}
                  themesInUse={themesInUse}
                  sectionThemes={sectionThemes}
                  onSectionThemeChange={onSectionThemeChange}
                  isGeneratedSection={isGeneratedSection}
                />
              )}
            </div>
          )}

        </div>

        {/* ── Address bar dropdown — rendered outside panel-box so shadow isn't clipped ── */}
        {dropdownOpen && files && activeFileId && onSelectFile && (
          <AddressBarDropdown
            files={files}
            activeFileId={activeFileId}
            componentName={componentName}
            isExiting={isDropdownExiting}
            onSelectFile={onSelectFile}
            onClose={handleDropdownClose}
            extraProjects={extraProjects}
          />
        )}

        {/* ── Toolbox drawer — "Add" menu from Plus button ── */}
        {toolboxOpen && (
          <ToolboxDrawer
            isExiting={isToolboxExiting}
            onAddFile={() => onAddFile?.('untitled.tsx')}
            onAddFolder={() => onAddFile?.('components/')}
            onCreateComponent={() => onAddFile?.('NewComponent.tsx')}
            onClose={handleToolboxClose}
          />
        )}

        {/* ── Animated search icon — only in code view ── */}
        {activeView === 'code' && (
          <div style={{
            position: 'absolute',
            left: 11 + 36 + 11 + 1 + 11,
            top: 10 + 1 + 6,
            width: 22,
            height: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 21,
            pointerEvents: 'none',
          }}>
            <AnimatedSearchIcon expanded={dropdownOpen} size={16} color="var(--rosetta-fg-muted)" />
          </div>
        )}
      </div>

      {/* No CSS width transitions needed — view-switch animation handled by Web Animations API */}
    </div>
  )
}

// ── Handle area (inside panel, revealed by height growth) ───────────────────

function HandleArea({
  isExpanded,
  isDragging,
  snapHint,
  snapBarPosition,
  onSnapClick,
  topGrowth,
  hoverZoneProps,
  dragRegionProps,
  panelState,
}: {
  isExpanded: boolean
  isDragging: boolean
  snapHint: 'left' | 'right' | null
  snapBarPosition: number
  onSnapClick: (side: 'left' | 'right') => void
  topGrowth: number
  hoverZoneProps: { onMouseEnter: () => void; onMouseLeave: () => void; onMouseMove: (e: React.MouseEvent) => void }
  dragRegionProps: { onMouseDown: (e: React.MouseEvent) => void }
  panelState: PanelState
}) {
  const leftDisabled = panelState === 'snapped-left'
  const rightDisabled = panelState === 'snapped-right'
  const showLeft = snapHint === 'left'
  const showRight = snapHint === 'right'
  const hasSnap = showLeft || showRight

  return (
    <div
      {...hoverZoneProps}
      {...dragRegionProps}
      style={{
        height: topGrowth,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        background: 'var(--rosetta-bg-base)',
        overflow: 'visible',
        position: 'relative',
        zIndex: 7,
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        transition: 'height 0.45s cubic-bezier(0.22, 1, 0.36, 1), background 0.3s ease',
      }}
    >
      <div style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        opacity: isExpanded ? 1 : 0,
        transform: isExpanded ? 'translateY(0)' : 'translateY(6px)',
        transition: 'opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}>
        {/* Controls row */}
        <div style={{
          position: 'relative',
          display: 'flex',
          width: '100%',
          alignItems: 'center',
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          transform: 'translateY(6px)',
        }}>
          {/* Labels overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            color: '#8C8C8C',
            fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: 'var(--text-action-font-size)',
            lineHeight: 'var(--text-action-line-height)',
            fontWeight: 500,
            textAlign: 'center',
            pointerEvents: 'none',
          }}>
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: showLeft ? 1 : 0,
              visibility: showLeft ? 'visible' : 'hidden',
              transition: 'opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
            }}>
              Snap to left
            </div>
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: showRight ? 1 : 0,
              visibility: showRight ? 'visible' : 'hidden',
              transition: 'opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
            }}>
              Snap to right
            </div>
          </div>

          {/* Snap left indicator */}
          <button
            onClick={(e) => { e.stopPropagation(); if (!leftDisabled) onSnapClick('left') }}
            style={{
              zIndex: 1,
              height: '100%',
              flexGrow: 0,
              flexShrink: 0,
              padding: '0 0 0 11px',
              border: 'none',
              background: 'transparent',
              cursor: leftDisabled ? 'grab' : 'pointer',
              outline: 'none',
              pointerEvents: isExpanded && !leftDisabled ? 'auto' : 'none',
            }}
          >
            <div style={{ transform: 'scale(0.9)' }}>
              <SnapIcon side="left" active={showLeft} />
            </div>
          </button>

          {/* Handle pill */}
          <div style={{
            display: 'flex',
            height: '100%',
            flexGrow: 1,
            flexShrink: 1,
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}>
            <div style={{
              width: 54,
              height: 4,
              borderRadius: 10,
              background: isDragging ? '#A0A0A0' : isExpanded ? '#C0C0C0' : 'var(--rosetta-fg-disabled)',
              opacity: hasSnap ? 0 : isDragging ? 1 : 0.5,
              transform: hasSnap
                ? `translateX(${showLeft ? '-480%' : '480%'}) scaleY(1.8) scaleX(0.4)`
                : `translateX(${snapBarPosition * 80}%) scaleY(1) scaleX(1)`,
              transition: hasSnap
                ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease'
                : snapBarPosition === 0
                  ? 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s 0.1s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease'
                  : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s 0.1s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease',
            }} />
          </div>

          {/* Snap right indicator */}
          <button
            onClick={(e) => { e.stopPropagation(); if (!rightDisabled) onSnapClick('right') }}
            style={{
              zIndex: 1,
              height: '100%',
              flexGrow: 0,
              flexShrink: 0,
              padding: '0 11px 0 0',
              border: 'none',
              background: 'transparent',
              cursor: rightDisabled ? 'grab' : 'pointer',
              outline: 'none',
              pointerEvents: isExpanded && !rightDisabled ? 'auto' : 'none',
            }}
          >
            <div style={{ transform: 'scale(0.9)' }}>
              <SnapIcon side="right" active={showRight} />
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Snap icon — screen outline with docked panel ────────────────────────────

function SnapIcon({ side, active }: { side: 'left' | 'right'; active: boolean }) {
  const isLeft = side === 'left'
  return (
    <div style={{
      width: 30,
      height: 20,
      position: 'relative',
      pointerEvents: 'none',
      opacity: active ? 1 : 0,
      transform: active
        ? 'scale(0.95) translateX(0)'
        : `scale(0.57) translateX(${isLeft ? '60%' : '-60%'})`,
      transition: active
        ? 'transform 0.45s 0.12s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s 0.12s cubic-bezier(0.22, 1, 0.36, 1)'
        : 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
    }}>
      {/* Screen container — gradient fill */}
      <div style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 4,
        background: isLeft
          ? 'linear-gradient(to right, #999, #ccc)'
          : 'linear-gradient(to left, #999, #ccc)',
      }} />
      {/* Docked panel knob — slides in following the pill's trajectory */}
      <div style={{
        position: 'absolute',
        top: 2,
        bottom: 2,
        [isLeft ? 'left' : 'right']: 2,
        width: 11,
        borderRadius: 2.5,
        background: 'var(--rosetta-bg-base)',
        transform: active
          ? 'translateX(0)'
          : `translateX(${isLeft ? '5px' : '-5px'})`,
        transition: active
          ? 'transform 0.5s 0.18s cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
      }} />
    </div>
  )
}

// ── Shared light-theme code editor (Monaco) ─────────────────────────────────

function LightCodeEditor({
  code,
  onChange,
  language = 'typescript',
  borderTop,
  darkMode = false,
  hovered = false,
}: {
  code: string
  onChange: (val: string) => void
  language?: string
  borderTop?: boolean
  darkMode?: boolean
  hovered?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const monacoRef = useRef<typeof import('monaco-editor') | null>(null)
  const prevDarkMode = useRef(darkMode)

  // Switch Monaco theme instantly on dark mode toggle
  useEffect(() => {
    if (prevDarkMode.current !== darkMode) {
      prevDarkMode.current = darkMode
      if (monacoRef.current) {
        monacoRef.current.editor.setTheme(darkMode ? 'rosetta-dark' : 'rosetta-light')
      }
    }
  }, [darkMode])

  const handleMount: OnMount = (editorInstance, monaco) => {
    monacoRef.current = monaco

    // Suppress all diagnostic squiggles — sandbox can't resolve imports
    monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: true,
    })
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: true,
    })
    monaco.languages.json?.jsonDefaults?.setDiagnosticsOptions?.({
      validate: false,
    })
    // Build Monaco theme from a Rosetta token set
    function defineRosettaTheme(
      name: string,
      base: 'vs' | 'vs-dark',
      t: typeof rosettaLight,
    ) {
      monaco.editor.defineTheme(name, {
        base,
        inherit: true,
        rules: [
          { token: 'keyword',              foreground: hex(t.fg.accent) },
          { token: 'keyword.control',      foreground: hex(t.fg.accent) },
          { token: 'string',               foreground: hex(t.fg.danger) },
          { token: 'string.key',           foreground: hex(t.fg.danger) },
          { token: 'number',               foreground: hex(t.fg.success) },
          { token: 'constant',             foreground: hex(t.fg.success) },
          { token: 'comment',              foreground: hex(t.fg.muted) },
          { token: 'type',                 foreground: hex(t.fg.accent) },
          { token: 'type.identifier',      foreground: hex(t.fg.accent) },
          { token: 'variable',             foreground: hex(t.fg.default) },
          { token: 'identifier',           foreground: hex(t.fg.default) },
          { token: 'function',             foreground: hex(t.fg.warning) },
          { token: 'entity.name.function', foreground: hex(t.fg.warning) },
        ],
        colors: {
          'editor.background':                 base === 'vs-dark' ? t.bg.base : '#00000000',
          'editor.foreground':                 t.fg.default,
          'editor.lineHighlightBackground':    '#00000000',
          'editor.lineHighlightBorder':        '#00000000',
          'editorLineNumber.foreground':       t.fg.disabled,
          'editorLineNumber.activeForeground': t.fg.default,
          'editor.selectionBackground':        t.fg.accent + '30',
          'editorCursor.foreground':           t.fg.default,
          'editorGutter.background':           base === 'vs-dark' ? t.bg.base : '#00000000',
          'editorStickyScroll.background':     t.bg.inset + 'D9',
          'editorStickyScrollHover.background': t.bg.inset + 'D9',
        },
      })
    }

    // Lighter dark theme — lifts backgrounds for softer contrast
    const rosettaDarkSoft: typeof rosettaDark = {
      fg: {
        ...rosettaDark.fg,
        default: '#E8E8E8',
        muted: '#8A8A8A',
        disabled: '#5A5A5A',
      },
      bg: {
        ...rosettaDark.bg,
        base: '#1E1E1E',
        default: '#2A2A2A',
        inset: '#242424',
        muted: '#3E3E3E',
      },
    }

    defineRosettaTheme('rosetta-light', 'vs', rosettaLight)
    defineRosettaTheme('rosetta-dark', 'vs-dark', rosettaDarkSoft)

    // Apply the correct theme based on darkMode prop
    monaco.editor.setTheme(darkMode ? 'rosetta-dark' : 'rosetta-light')

    // Inject CSS overrides for sticky scroll full-width, font, and gutter padding
    if (!document.getElementById('monaco-rosetta-overrides')) {
      const style = document.createElement('style')
      style.id = 'monaco-rosetta-overrides'
      style.textContent = `
        .monaco-editor .sticky-widget {
          width: 100% !important;
          left: 0 !important;
          border-bottom: 1px solid rgba(128,128,128,0.15);
        }
        .monaco-editor,
        .monaco-editor .view-lines,
        .monaco-editor .view-line,
        .monaco-editor .view-line span,
        .monaco-editor .margin,
        .monaco-editor .sticky-widget,
        .monaco-editor .lines-content,
        .monaco-editor .line-numbers,
        .monaco-editor .mtk1,
        .monaco-editor [class^="mtk"] {
          font-family: 'SF Mono', SFMono-Regular, 'Fira Code', Menlo, Monaco, 'Courier New', monospace !important;
        }
        .monaco-editor textarea {
          spellcheck: false;
        }
        .monaco-editor [class*="inputarea"] {
          -webkit-spell-check: none;
          spell-check: none;
        }
      `
      document.head.appendChild(style)
    }

    // Disable browser spellcheck on Monaco's hidden textarea
    const textarea = containerRef.current?.querySelector('textarea')
    if (textarea) {
      textarea.setAttribute('spellcheck', 'false')
      textarea.setAttribute('autocorrect', 'off')
      textarea.setAttribute('autocapitalize', 'off')
    }
  }

  return (
    <div
      ref={containerRef}
      spellCheck={false}
      style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden',
        background: darkMode ? '#1E1E1E' : hovered ? 'var(--rosetta-bg-inset)' : 'var(--rosetta-bg-base)',
        borderTop: borderTop ? '1px solid var(--rosetta-border-default)' : undefined,
        transition: darkMode ? 'none' : 'background 0.6s ease',
        position: 'relative',
      }}
    >
      <Editor
        height="100%"
        width="100%"
        language={language}
        value={code}
        onChange={(val) => onChange(val ?? '')}
        onMount={handleMount}
        options={{
          // Monaco's options API takes literal numbers, not CSS var strings,
          // so these can't reference --text-* tokens. 12px matches Rosetta
          // Action / Caption; 22px matches Body line-height — consistent
          // with the editor chrome even if it can't consume the tokens directly.
          fontSize: 12,
          lineHeight: 22,
          fontFamily: "'Geist Mono', SFMono-Regular, 'SF Mono', Menlo, Monaco, 'Courier New', monospace",
          fontWeight: '400',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          scrollbar: {
            vertical: 'hidden',
            horizontal: 'auto',
            useShadows: false,
          },
          padding: { top: 11, bottom: 11 },
          lineNumbers: 'on',
          lineNumbersMinChars: 5,
          lineDecorationsWidth: 22,
          glyphMargin: false,
          folding: false,
          renderLineHighlight: 'none',
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          overviewRulerBorder: false,
          contextmenu: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          stickyScroll: { enabled: true },
        }}
      />
    </div>
  )
}

// ── Shared header button ─────────────────────────────────────────────────────

function HeaderBtn({
  children,
  onClick,
  title,
  active = false,
}: {
  children: React.ReactNode
  onClick?: (e: React.MouseEvent) => void
  title?: string
  active?: boolean
}) {
  const { ref, hovered, showTooltip, onMouseEnter, onMouseLeave } = useTooltip()

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        position: 'relative',
        width: 36,
        height: 36,
        background: active ? 'var(--rosetta-bg-default)' : 'var(--rosetta-bg-base)',
        border: 'none',
        borderRadius: 6,
        cursor: onClick ? 'pointer' : 'default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        color: 'var(--rosetta-fg-default)',
        transition: 'background 0.2s ease, color 0.2s ease',
      }}
    >
      {(hovered || active) && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: active ? 'var(--rosetta-bg-muted)' : 'var(--rosetta-bg-default)',
          borderRadius: 6,
        }} />
      )}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
      {title && <Tooltip text={title} anchorRef={ref} visible={showTooltip} />}
    </button>
  )
}

// ── Code toggle icon — official Rosetta "Code" glyph ────────────────────────

function CodeToggleIcon({ muted = false }: { muted?: boolean }) {
  // Uses the canonical Rosetta `</>` glyph from site-builder-foundation.
  // The previous local version appended a decorative diamond below the
  // brackets — removed at the user's request to match Rosetta's spec.
  return (
    <div style={{ width: 18, height: 15, opacity: muted ? 0.45 : 1 }}>
      <CodeIcon />
    </div>
  )
}

// ── Schema tab bar (Content | Design) ───────────────────────────────────────

function SchemaTabBar({
  activeTab,
  onTabChange,
}: {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
}) {
  const [hoveredTab, setHoveredTab] = useState<ActiveTab | null>(null)
  const tabs: { id: ActiveTab; label: string }[] = [
    { id: 'content', label: 'Content' },
    { id: 'design', label: 'Design' },
  ]

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 4,
    }}>
      {tabs.map(({ id, label }) => {
        const isActive = activeTab === id
        const isHovered = hoveredTab === id
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            onMouseEnter={() => setHoveredTab(id)}
            onMouseLeave={() => setHoveredTab(null)}
            style={{
              height: 36,
              padding: '0 12px',
              border: 'none',
              borderRadius: 6,
              background: isActive
                ? 'var(--rosetta-bg-muted)'
                : isHovered
                  ? 'var(--rosetta-bg-default)'
                  : 'transparent',
              fontSize: 'var(--text-body-font-size)',
              lineHeight: 'var(--text-body-line-height)',
              fontWeight: 500,
              color: isActive
                ? '#0E0E0E'
                : isHovered
                  ? '#0E0E0E'
                  : 'var(--rosetta-fg-muted)',
              cursor: 'pointer',
              outline: 'none',
              transition: 'background 0.2s ease, color 0.2s ease',
            }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

// ── Floating Action Pill — Vercel-style micro-interaction ─────────────────────

type PillState = 'collapsed' | 'expanded'

function FloatingActionPill({
  code,
  onCodeChange,
  activeLanguage,
  darkMode = false,
  onToggleDarkMode,
  onReload,
  borderRadius: insetRadius = 5,
}: {
  code: string
  onCodeChange: (val: string) => void
  activeLanguage: string
  darkMode: boolean
  onToggleDarkMode?: () => void
  onReload?: () => void
  borderRadius?: number
}) {
  const [pillState, setPillState] = useState<PillState>('collapsed')
  const [paneHovered, setPaneHovered] = useState(false)
  const [pillOffsetX, setPillOffsetX] = useState(0)
  const collapseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const codeAreaRef = useRef<HTMLDivElement>(null)
  const isTypingRef = useRef(false)
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevCodeRef = useRef(code)

  // Track typing — when code changes, mark typing
  useEffect(() => {
    if (code !== prevCodeRef.current) {
      prevCodeRef.current = code
      isTypingRef.current = true
      if (typingTimer.current) clearTimeout(typingTimer.current)
      typingTimer.current = setTimeout(() => {
        isTypingRef.current = false
      }, 500)
    }
  }, [code])

  const clearCollapseTimer = useCallback(() => {
    if (collapseTimer.current) {
      clearTimeout(collapseTimer.current)
      collapseTimer.current = null
    }
  }, [])

  const scheduleCollapse = useCallback(() => {
    clearCollapseTimer()
    const delay = isTypingRef.current ? 2000 : 5000
    collapseTimer.current = setTimeout(() => {
      setPillState('collapsed')
    }, delay)
  }, [clearCollapseTimer])

  const handleCodeAreaEnter = useCallback(() => {
    setPaneHovered(true)
    setPillState('expanded')
    scheduleCollapse()
  }, [scheduleCollapse])

  const handleCodeAreaMove = useCallback((e: React.MouseEvent) => {
    const el = codeAreaRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const normalized = ((e.clientX - rect.left) / rect.width - 0.5) * 2 // -1 to 1
    setPillOffsetX(normalized * 3) // max ±3px drift
  }, [])

  const handleCodeAreaLeave = useCallback(() => {
    setPaneHovered(false)
    clearCollapseTimer()
    setPillState('collapsed')
    setPillOffsetX(0)
  }, [clearCollapseTimer])

  // When pill is hovered, keep it expanded
  const handlePillEnter = useCallback(() => {
    clearCollapseTimer()
  }, [clearCollapseTimer])

  const handlePillLeave = useCallback(() => {
    scheduleCollapse()
  }, [scheduleCollapse])

  // Cleanup
  useEffect(() => {
    return () => {
      if (collapseTimer.current) clearTimeout(collapseTimer.current)
      if (typingTimer.current) clearTimeout(typingTimer.current)
    }
  }, [])

  // Pill action items
  const actions = [
    { id: 'reload', label: 'Reload', icon: <img src="/assets/reload.svg" alt="" width={16} height={16} style={{ display: 'block' }} />, onClick: onReload },
    { id: 'theme', label: darkMode ? 'Light mode' : 'Dark mode', icon: <ContrastIcon color="var(--rosetta-fg-default)" flipped={darkMode} />, onClick: onToggleDarkMode },
    { id: 'more', label: 'More', icon: <MoreDotsIcon />, onClick: undefined },
  ]

  const isExpanded = pillState === 'expanded'

  return (
    <div
      ref={codeAreaRef}
      onMouseEnter={handleCodeAreaEnter}
      onMouseMove={handleCodeAreaMove}
      onMouseLeave={handleCodeAreaLeave}
      style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', minHeight: 0, borderRadius: insetRadius, border: '1px solid var(--rosetta-border-default)' }}
    >
      <LightCodeEditor
        code={code}
        onChange={onCodeChange}
        language={activeLanguage}
        darkMode={darkMode}
        hovered={paneHovered}
      />

      {/* Floating pill — bottom center */}
      <div
        onMouseEnter={handlePillEnter}
        onMouseLeave={handlePillLeave}
        style={{
          position: 'absolute',
          bottom: 14,
          left: '50%',
          transform: `translateX(calc(-50% + ${pillOffsetX}px))`,
          height: isExpanded ? 40 : 26,
          borderRadius: isExpanded ? 20 : 13,
          background: 'var(--rosetta-bg-base)',
          boxShadow: '0px 2px 12px 0px rgba(0, 0, 0, 0.08), 0px 0px 1px 0px rgba(0, 0, 0, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 5,
          overflow: 'hidden',
          width: isExpanded ? `${actions.length * 44 + 16}px` : '48px',
          transition: 'width 0.25s cubic-bezier(0.22, 1, 0.36, 1), height 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          transformOrigin: 'bottom center',
          cursor: 'default',
        }}
      >
        {/* Collapsed: just a subtle pill shape */}
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isExpanded ? 0 : 1,
          transform: isExpanded ? 'scale(1.4)' : 'scale(1)',
          transition: 'opacity 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: isExpanded ? 'none' : 'auto',
        }}>
          <div style={{
            width: 24,
            height: 4,
            borderRadius: 2,
            background: 'var(--rosetta-border-default)',
          }} />
        </div>

        {/* Expanded: action icons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? 'scale(1)' : 'scale(0.65)',
          transition: 'opacity 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: isExpanded ? 'auto' : 'none',
          padding: '0 8px',
        }}>
          {actions.map((action) => (
            <PillIconButton
              key={action.id}
              label={action.label}
              onClick={action.onClick}
            >
              {action.icon}
            </PillIconButton>
          ))}
        </div>
      </div>
    </div>
  )
}

function PillIconButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick?: () => void
  children: React.ReactNode
}) {
  const { ref, hovered, showTooltip, onMouseEnter, onMouseLeave } = useTooltip(400)
  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        border: 'none',
        background: hovered ? 'var(--rosetta-bg-default)' : 'transparent',
        cursor: onClick ? 'pointer' : 'default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
        transition: 'background 0.15s ease',
        color: 'var(--rosetta-fg-default)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18 }}>
        {children}
      </div>
      <Tooltip text={label} anchorRef={ref} visible={showTooltip} />
    </button>
  )
}

function MoreDotsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <circle cx="3.5" cy="8" r="1.5" />
      <circle cx="8" cy="8" r="1.5" />
      <circle cx="12.5" cy="8" r="1.5" />
    </svg>
  )
}

// ── Utility icons ────────────────────────────────────────────────────────────

function RotateIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M11 3a5 5 0 1 0 1 4" />
      <path d="M11 1v3h-3" />
    </svg>
  )
}

function SlidersIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 3v8M7 3v8M11 3v8" />
      <circle cx="3" cy="9" r="1.5" fill="currentColor" />
      <circle cx="7" cy="5" r="1.5" fill="currentColor" />
      <circle cx="11" cy="8" r="1.5" fill="currentColor" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M2 2l8 8M10 2l-8 8" />
    </svg>
  )
}

function ContrastIcon({ color = '#0E0E0E', flipped = false }: { color?: string; flipped?: boolean }) {
  return (
    <svg
      width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ transform: flipped ? 'scaleX(-1)' : undefined, display: 'block' }}
    >
      <circle cx="9" cy="9" r="7.25" stroke={color} strokeWidth="1.5" />
      <path d="M9 2C12.866 2 16 5.134 16 9C16 12.866 12.866 16 9 16V2Z" fill={color} />
    </svg>
  )
}

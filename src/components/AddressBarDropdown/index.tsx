import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import type { ComponentFile } from 'site-builder-foundation'
import { useDropdownKeyboard } from './useDropdownKeyboard'
import { wrapSrcdoc } from '../IdeaCarousel'

// ── Icon assets ───────────────────────────────────────────────────────────────

const ICON = {
  searchGlyph: '/assets/search-glyph.svg',
  folder:      '/assets/folder.svg',
}

// ── Rosetta spacing constants (mirrors --space-N tokens) ──────────────────────

const SP1 = 6    // var(--space-1)
const SP2 = 11   // var(--space-2)
const SP3 = 16   // var(--space-3)
const SP7 = 38   // var(--space-7)
const SP8 = 44   // var(--space-8)

// ── Sibling projects (stub data for the parent-level manifest) ────────────────

const SIBLING_PROJECTS = [
  { id: 'proj-1', name: 'maskMorph', isActive: true, color: '#c48988', thumbnail: '/assets/adrienne.png' },
  { id: 'proj-2', name: 'portfolioCard', color: '#7B9ACC', thumbnail: '/adrienne-diary.png' },
  { id: 'proj-3', name: 'PricingTable', color: '#8DB580' },
  { id: 'proj-4', name: 'Testimonials', color: '#C4A06E' },
  { id: 'proj-5', name: 'ContactForm', color: '#9B8CB5' },
]

// ── Types ─────────────────────────────────────────────────────────────────────

type ItemKind = 'back' | 'folder' | 'file'
type View = 'files' | 'projects'

interface DirectoryItem {
  id: string
  kind: ItemKind
  name: string
  fileId?: string
  extension?: string
  isActive?: boolean
  children?: DirectoryItem[]
  depth?: number  // 0 = top-level, 1 = inside folder
}

interface ExtraProject {
  id: string
  name: string
  fileId: string
  color?: string
  htmlContent?: string
}

interface AddressBarDropdownProps {
  files: ComponentFile[]
  activeFileId: string
  componentName: string
  isExiting?: boolean
  onSelectFile: (fileId: string) => void
  onClose: () => void
  extraProjects?: ExtraProject[]
}

// ── Inline SVG glyphs (currentColor for automatic dark mode) ──────────────────

function SearchGlyphSpacer() {
  // Invisible spacer — the collapsed bar's AnimatedSearchIcon persists underneath
  return (
    <div style={{ width: 22, height: 22, flexShrink: 0 }} />
  )
}

// All glyph paths below are from the Figma MCP (Code Canvas node 415:5166).
// Original SVGs use fill with var(--fill-0, #hex) — replaced with currentColor.

function CrossSmallGlyph() {
  // No Figma asset — Rosetta Cross Small (standard X)
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function ArrowLeftGlyph() {
  // Figma: Arrow Left Glyph — 12.637×10, rendered at native size and centered via flex parent
  return (
    <svg width="13" height="10" viewBox="0 0 12.6367 10" fill="none" style={{ display: 'block' }}>
      <path d="M2.86303 4.25L7.09719 0H4.97982L0 4.99845L4.98063 10H7.09752L2.8653 5.75L12.6367 5.75V4.25L2.86303 4.25Z" fill="currentColor" />
    </svg>
  )
}

function FolderGlyph({ open = false }: { open?: boolean }) {
  // BiFolder / BiFolderOpen from react-icons/bi
  if (open) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ display: 'block' }}>
        <path d="M2.165 19.551c.186.28.499.449.835.449h15c.4 0 .762-.238.919-.606l3-7A.998.998 0 0 0 21 11h-1V7c0-1.103-.897-2-2-2h-6.1L9.616 3.213A.997.997 0 0 0 9 3H4c-1.103 0-2 .897-2 2v14h.007a1 1 0 0 0 .158.551zM17.341 18H4.517l2.143-5h12.824l-2.143 5zM18 7v4H6c-.4 0-.762.238-.919.606L4 14.129V7h14z" />
      </svg>
    )
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ display: 'block' }}>
      <path d="M20 5h-8.586L9.707 3.293A.997.997 0 0 0 9 3H4c-1.103 0-2 .897-2 2v14c0 1.103.897 2 2 2h16c1.103 0 2-.897 2-2V7c0-1.103-.897-2-2-2zM4 19V7h16l.002 12H4z" />
    </svg>
  )
}

function ChevronRightGlyph() {
  // Figma: Chevron Right Glyph — 7.121×10 filled path
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M0 10L5 5L0 0H2.121L7.121 5L2.121 10H0Z" fill="currentColor" transform="translate(4.44, 3)" />
    </svg>
  )
}

function ArrowUpGlyph() {
  // Figma: Arrow Up Glyph (keyboard bar)
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6.75 9.5V3.56L8.72 5.53L9.78 4.47L6 0.69L2.22 4.47L3.28 5.53L5.25 3.56V9.5H6.75Z" fill="currentColor" transform="translate(0, 1)" />
    </svg>
  )
}

function ArrowDownGlyph() {
  // Figma: Arrow Small Down Glyph (keyboard bar)
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M5.25 2.5V8.44L3.28 6.47L2.22 7.53L6 11.31L9.78 7.53L8.72 6.47L6.75 8.44V2.5H5.25Z" fill="currentColor" transform="translate(0, -1)" />
    </svg>
  )
}

// Code component glyph — used in the projects list
function CodeComponentGlyph() {
  // Figma: Chevron Left Right Glyph — 14×8 filled path
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2.121 4L6.121 8H4L0 4L4 0H6.121L2.121 4Z" fill="currentColor" transform="translate(1, 4)" />
      <path d="M10 0L14 4L10 8H7.879L11.879 4L7.879 0H10Z" fill="currentColor" transform="translate(1, 4)" />
    </svg>
  )
}

// ── File type → glyph mapping (exact Figma Rosetta glyphs) ────────────────────

function FileTypeGlyph({ extension }: { extension?: string }) {
  switch (extension) {
    case '.ts':
    case '.tsx':
    case '.js':
    case '.jsx':
    case '.json':
      // Figma: Chevron Left Right Glyph — code brackets <>
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2.121 4L6.121 8H4L0 4L4 0H6.121L2.121 4Z" fill="currentColor" transform="translate(1, 4)" />
          <path d="M10 0L14 4L10 8H7.879L11.879 4L7.879 0H10Z" fill="currentColor" transform="translate(1, 4)" />
        </svg>
      )
    case '.png':
    case '.jpg':
    case '.jpeg':
    case '.gif':
    case '.svg':
    case '.webp':
      // Figma: Photo Glyph (node 436:4424) — 14×11 landscape/image icon
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M14 11H0V0H14V11ZM2.405 9.5H9.939L6.021 5.582L2.405 9.5ZM1.5 8.27L4.979 4.5H7.061L12.061 9.5H12.5V1.5H1.5V8.27ZM10 3C10.552 3 11 3.448 11 4C11 4.552 10.552 5 10 5C9.448 5 9 4.552 9 4C9 3.448 9.448 3 10 3Z" fill="currentColor" transform="translate(1, 2.5)" />
        </svg>
      )
    case '.css':
      // Figma: Number/Hash Glyph — 12×16.209 filled path
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3.243 16.209L2.479 16.102H3.258L3.243 16.209ZM7.994 16.197L7.227 16.102H8.006L7.994 16.197ZM9.381 5.104H12V6.604H9.193L8.818 9.604H12V11.104H8.631L8.256 14.102H6.744L7.119 11.104H3.961L3.539 14.102H2.023L2.445 11.104H0V9.604H2.656L3.078 6.604H0V5.104H3.289L3.711 2.102H5.227L4.805 5.104H7.869L8.244 2.102H9.756L9.381 5.104ZM4.172 9.604H7.307L7.682 6.604H4.594L4.172 9.604Z" fill="currentColor" transform="translate(2, -0.1) scale(0.75)" />
        </svg>
      )
    case '.md':
      // Figma: Info Circle Glyph — 14×14 filled path
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <g transform="translate(1, 1)">
            <path d="M7.75 4.5H6.25V3H7.75V4.5Z" fill="currentColor" />
            <path d="M6.25 11V5.914H7.75V11H6.25Z" fill="currentColor" />
            <path fillRule="evenodd" clipRule="evenodd" d="M14 7C14 10.866 10.866 14 7 14C3.134 14 0 10.866 0 7C0 3.134 3.134 0 7 0C10.866 0 14 3.134 14 7ZM12.5 7C12.5 10.038 10.038 12.5 7 12.5C3.962 12.5 1.5 10.038 1.5 7C1.5 3.962 3.962 1.5 7 1.5C10.038 1.5 12.5 3.962 12.5 7Z" fill="currentColor" />
          </g>
        </svg>
      )
    default:
      // Generic file icon
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="3" y="2" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M5.5 6H10.5M5.5 8.5H10.5M5.5 11H8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        </svg>
      )
  }
}

// ── Build directory items ─────────────────────────────────────────────────────

function buildDirectoryItems(files: ComponentFile[], activeFileId: string): DirectoryItem[] {
  const items: DirectoryItem[] = []
  const folderMap = new Map<string, DirectoryItem[]>()

  // Group nested files by folder
  for (const f of files) {
    const parts = f.name.split('/')
    if (parts.length > 1) {
      const folder = parts[0]
      if (!folderMap.has(folder)) folderMap.set(folder, [])
      const fileName = parts.slice(1).join('/')
      const ext = '.' + (fileName.split('.').pop() ?? '')
      folderMap.get(folder)!.push({
        id: f.id,
        kind: 'file',
        name: fileName,
        fileId: f.id,
        extension: ext,
        isActive: f.id === activeFileId,
      })
    }
  }

  // Add folders with their children
  for (const [folder, children] of folderMap) {
    items.push({ id: `folder-${folder}`, kind: 'folder', name: folder, children })
  }

  // Add top-level files
  for (const f of files) {
    const parts = f.name.split('/')
    if (parts.length > 1) continue
    const ext = '.' + (f.name.split('.').pop() ?? '')
    items.push({
      id: f.id,
      kind: 'file',
      name: f.name,
      fileId: f.id,
      extension: ext,
      isActive: f.id === activeFileId,
    })
  }

  return items
}

// Flatten visible items for keyboard navigation (respects expanded folders)
function flattenItems(items: DirectoryItem[], expandedFolders: Set<string>): DirectoryItem[] {
  const flat: DirectoryItem[] = []
  for (const item of items) {
    flat.push({ ...item, depth: 0 })
    if (item.kind === 'folder' && expandedFolders.has(item.id) && item.children) {
      for (const child of item.children) {
        flat.push({ ...child, depth: 1 })
      }
    }
  }
  return flat
}

// ── Slide direction constants ─────────────────────────────────────────────────

const SLIDE_DURATION = 200 // ms

// ── Main component ────────────────────────────────────────────────────────────

export default function AddressBarDropdown({
  files,
  activeFileId,
  componentName,
  isExiting = false,
  onSelectFile,
  onClose,
  extraProjects = [],
}: AddressBarDropdownProps) {
  // Merge hardcoded projects with dynamically generated sections
  // Set isActive based on which component is currently being edited
  const allProjects = useMemo(() => [
    ...SIBLING_PROJECTS.map(p => ({ ...p, isActive: p.name === componentName })),
    ...extraProjects.map(p => ({ id: p.id, name: p.name, isActive: p.name === componentName, color: p.color || '#A0A0A0', fileId: p.fileId, htmlContent: p.htmlContent })),
  ], [extraProjects, componentName])
  const [searchQuery, setSearchQuery] = useState('')
  const [view, setView] = useState<View>('files')
  const [slideDir, setSlideDir] = useState<'left' | 'right' | null>(null)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  const [chipPresent, setChipPresent] = useState(true)
  const [chipManuallyRemoved, setChipManuallyRemoved] = useState(false)
  const [chipHighlighted, setChipHighlighted] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const allItems = useMemo(() => buildDirectoryItems(files, activeFileId), [files, activeFileId])

  // When searching, flatten all nested files and filter; otherwise respect accordion state
  // The back-nav row is included as index 0 (kind:'back') when not searching
  const visibleItems = useMemo(() => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      const allFiles: DirectoryItem[] = []
      for (const item of allItems) {
        if (item.kind === 'file' && item.name.toLowerCase().includes(q)) allFiles.push(item)
        if (item.children) {
          for (const child of item.children) {
            if (child.name.toLowerCase().includes(q)) allFiles.push(child)
          }
        }
      }
      return allFiles
    }
    const backItem: DirectoryItem = { id: 'back-nav', kind: 'back', name: componentName }
    return [backItem, ...flattenItems(allItems, expandedFolders)]
  }, [allItems, searchQuery, expandedFolders, componentName])

  const toggleFolder = useCallback((folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev)
      if (next.has(folderId)) next.delete(folderId)
      else next.add(folderId)
      return next
    })
  }, [])

  const activeFileName = useMemo(() => {
    const f = files.find(f => f.id === activeFileId)
    return f?.name ?? 'index.tsx'
  }, [files, activeFileId])

  // Keyboard item count depends on the active view
  const keyboardItemCount = view === 'files' ? visibleItems.length : allProjects.length

  const handleSelect = useCallback((index: number) => {
    if (view === 'projects') {
      const proj = allProjects[index] as any
      if (proj?.fileId) {
        // Generated section — select it and close
        onSelectFile(proj.fileId)
        onClose()
      } else if (proj?.isActive) {
        navigateToFiles()
      }
      return
    }
    const item = visibleItems[index]
    if (!item) return
    if (item.kind === 'back') {
      navigateToProjects()
      return
    }
    if (item.kind === 'folder') {
      toggleFolder(item.id)
      return
    }
    if (item.kind === 'file' && item.fileId) {
      onSelectFile(item.fileId)
      onClose()
    }
  }, [view, visibleItems, onSelectFile, onClose])

  // Arrow callbacks are passed via refs inside the hook, so they can safely
  // reference navigateToProjects/resetHighlight which are defined after the hook call.
  const handleArrowLeft = useCallback((index: number): boolean => {
    if (view !== 'files') return false
    const item = visibleItems[index]
    if (!item) return false
    if (item.kind === 'back') {
      navigateToProjects()
      return true
    }
    if (item.kind === 'folder' && expandedFolders.has(item.id)) {
      toggleFolder(item.id)
      return true
    }
    return false
  }, [view, visibleItems, expandedFolders, toggleFolder])

  const handleArrowRight = useCallback((index: number): boolean => {
    if (view !== 'files') return false
    const item = visibleItems[index]
    if (!item) return false
    if (item.kind === 'folder' && !expandedFolders.has(item.id)) {
      toggleFolder(item.id)
      return true
    }
    return false
  }, [view, visibleItems, expandedFolders, toggleFolder])

  const { highlightedIndex, setHighlightedIndex, handleKeyDown, resetHighlight } = useDropdownKeyboard({
    itemCount: keyboardItemCount,
    onSelect: handleSelect,
    onClose,
    onArrowLeft: handleArrowLeft,
    onArrowRight: handleArrowRight,
  })

  useEffect(() => { resetHighlight() }, [searchQuery, view, resetHighlight])

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 50)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const container = list.querySelector('[data-view-active]')
    if (!container) return
    const row = container.children[highlightedIndex] as HTMLElement
    if (row) row.scrollIntoView({ block: 'nearest' })
  }, [highlightedIndex])

  // ── View transitions ──────────────────────────────────────────────────────

  function navigateToProjects() {
    setSlideDir('left')
    setTimeout(() => {
      setView('projects')
      setSearchQuery('')
      setChipPresent(false)
      setChipHighlighted(false)
      resetHighlight()
      setTimeout(() => setSlideDir(null), SLIDE_DURATION)
    }, 20)
  }

  function navigateToFiles() {
    setSlideDir('right')
    setTimeout(() => {
      setView('files')
      setSearchQuery('')
      if (!chipManuallyRemoved) {
        setChipPresent(true)
        setChipHighlighted(false)
      }
      resetHighlight()
      setTimeout(() => setSlideDir(null), SLIDE_DURATION)
    }, 20)
  }

  // ── Positioning: grows 6px from address bar on all sides ──────────────────
  const ADDRESS_BAR_GROWTH = 6

  // Pill label changes per view
  const pillLabel = view === 'files' ? activeFileName : componentName

  return (
    <div
      ref={dropdownRef}
      className={isExiting ? 'dropdown-exit' : 'dropdown-enter'}
      style={{
        position: 'absolute',
        top: 10 - ADDRESS_BAR_GROWTH,
        left: (11 + 36 + 11) - ADDRESS_BAR_GROWTH,
        right: (11 + 36 + 11) - ADDRESS_BAR_GROWTH,
        zIndex: 20,
        background: 'var(--rosetta-bg-base)',
        border: '1px solid var(--rosetta-border-default)',
        borderRadius: SP1,
        boxShadow: 'var(--shadows-300)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* ── Display / Search bar — padding: 12px matches collapsed bar's 1px border + 11px padding ── */}
      <div style={{
        height: 36,
        margin: '5px 5px 0',
        borderRadius: SP1,
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        padding: '0 12px',
      }}>
        {/* Invisible spacer — collapsed bar's AnimatedSearchIcon shows through */}
        <SearchGlyphSpacer />
        {/* Filename chip with "in:" prefix — disappears when deleted */}
        {chipPresent && (
          <span
            onClick={() => {
              if (chipHighlighted) {
                setChipHighlighted(false)
                setChipPresent(false)
                setChipManuallyRemoved(true)
              } else {
                setChipHighlighted(true)
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 8px',
              marginLeft: SP1 + 2,
              background: chipHighlighted ? 'var(--rosetta-fg-default)' : 'var(--rosetta-bg-default)',
              borderRadius: 100,
              fontSize: 14,
              lineHeight: '18px',
              color: chipHighlighted ? 'var(--rosetta-bg-base)' : 'var(--rosetta-fg-default)',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              cursor: 'default',
              transition: 'background 0.1s ease, color 0.1s ease',
            }}
          >
            <span style={{ color: chipHighlighted ? 'var(--rosetta-bg-muted)' : 'var(--rosetta-fg-muted)' }}>in:</span>
            {pillLabel}
          </span>
        )}
        <input
          ref={inputRef}
          type="text"
          placeholder={chipPresent ? (view === 'projects' ? 'Search components' : 'Search code') : 'Search components, files, or code'}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value)
            if (chipHighlighted) setChipHighlighted(false)
          }}
          onKeyDown={(e) => {
            // Backspace with empty input: first highlights chip, second deletes it
            if (e.key === 'Backspace' && searchQuery === '' && chipPresent) {
              e.preventDefault()
              if (chipHighlighted) {
                setChipHighlighted(false)
                setChipPresent(false)
                setChipManuallyRemoved(true)
              } else {
                setChipHighlighted(true)
              }
              return
            }
            // Any other key clears chip highlight
            if (chipHighlighted && e.key !== 'Backspace') {
              setChipHighlighted(false)
            }
            handleKeyDown(e)
          }}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            fontSize: 14,
            lineHeight: '22px',
            color: 'var(--rosetta-fg-default)',
            marginLeft: chipPresent ? SP1 : 15,
            minWidth: 0,
          }}
        />
        <button
          onClick={() => {
            // Clear chip + search, or close if already empty
            if (searchQuery || chipPresent) {
              setSearchQuery('')
              setChipPresent(false)
              setChipManuallyRemoved(true)
              setChipHighlighted(false)
              inputRef.current?.focus()
            } else {
              onClose()
            }
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--rosetta-fg-default)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--rosetta-fg-muted)')}
          style={{
            width: 22,
            height: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            borderRadius: 4,
            flexShrink: 0,
            color: 'var(--rosetta-fg-muted)',
            padding: 0,
            transition: 'color 0.1s ease',
          }}
        >
          <CrossSmallGlyph />
        </button>
      </div>

      {/* ── Content area — slides between views ── */}
      <div
        ref={listRef}
        style={{
          borderTop: '1px solid var(--rosetta-border-default)',
          marginTop: SP1,
          maxHeight: 420,
          overflowX: 'hidden',
          overflowY: 'auto',
          position: 'relative',
        }}
      >
        {/* Slide container — holds both views side by side */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          width: '200%',
          transform: view === 'projects'
            ? 'translateX(0%)'
            : 'translateX(-50%)',
          transition: slideDir ? `transform ${SLIDE_DURATION}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none',
        }}>
          {/* ── Projects view (left panel) ── */}
          <div
            data-view-active={view === 'projects' ? '' : undefined}
            onMouseLeave={() => setHighlightedIndex(-1)}
            style={{ width: '50%', padding: `${SP2}px`, ...(view !== 'projects' ? { height: 0, overflow: 'visible' } : {}) }}
          >
            {/* Header label */}
            <div style={{
              padding: `2px ${SP2}px ${SP1}px`,
              fontSize: 11,
              fontWeight: 500,
              lineHeight: '16px',
              color: 'var(--rosetta-fg-muted)',
              textTransform: 'uppercase',
              letterSpacing: 0.75,
            }}>
              All Components
            </div>

            {/* 3-up thumbnail grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: SP1,
              padding: `0 ${SP2}px ${SP2}px`,
            }}>
              {allProjects.map((proj, i) => {
                const isHighlighted = view === 'projects' && i === highlightedIndex
                return (
                  <div
                    key={proj.id}
                    onClick={() => navigateToFiles()}
                    onMouseEnter={() => { if (view === 'projects') setHighlightedIndex(i) }}
                    style={{
                      cursor: 'pointer',
                      borderRadius: SP1,
                      overflow: 'hidden',
                      border: proj.isActive
                        ? '2px solid var(--rosetta-fg-default)'
                        : isHighlighted
                          ? '2px solid var(--rosetta-border-default)'
                          : '2px solid transparent',
                      transition: 'border-color 0.12s ease',
                    }}
                  >
                    {/* Thumbnail swatch */}
                    <div style={{
                      aspectRatio: '4 / 3',
                      background: proj.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden',
                    }}>
                      {(proj as any).htmlContent ? (
                        <iframe
                          srcDoc={wrapSrcdoc((proj as any).htmlContent)}
                          sandbox="allow-same-origin"
                          scrolling="no"
                          tabIndex={-1}
                          style={{
                            border: 'none',
                            width: 1200,
                            height: 800,
                            transform: 'scale(0.13)',
                            transformOrigin: 'top left',
                            pointerEvents: 'none',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                          }}
                        />
                      ) : (proj as any).thumbnail ? (
                        <img
                          src={(proj as any).thumbnail}
                          alt=""
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center 15%',
                          }}
                        />
                      ) : (
                        <svg width="24" height="24" viewBox="0 0 16 16" fill="none" style={{ opacity: 0.3 }}>
                          <path d="M2.5 8L5.5 5M2.5 8L5.5 11M13.5 8L10.5 5M13.5 8L10.5 11" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    {/* Label */}
                    <div style={{
                      padding: '6px 6px 7px',
                      fontSize: 11,
                      fontWeight: 500,
                      lineHeight: '14px',
                      color: proj.isActive ? 'var(--rosetta-fg-default)' : 'var(--rosetta-fg-default)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      background: proj.isActive ? 'var(--rosetta-bg-default)' : 'var(--rosetta-bg-base)',
                    }}>
                      {proj.name}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── Files view (right panel) ── */}
          <div
            data-view-active={view === 'files' ? '' : undefined}
            onMouseLeave={() => setHighlightedIndex(-1)}
            style={{ width: '50%', padding: `${SP2}px`, ...(view !== 'files' ? { height: 0, overflow: 'visible' } : {}) }}
          >
            {/* All items — back nav + folders + files in a single keyboard-navigable list */}
            {visibleItems.map((item, i) => {
              const isHighlighted = view === 'files' && i === highlightedIndex
              const childIndent = item.kind !== 'back' && !searchQuery ? SP8 : 0
              const nestedIndent = (item.depth ?? 0) > 0 ? SP3 + SP1 : 0

              if (item.kind === 'back') {
                return (
                  <div
                    key={item.id}
                    onClick={navigateToProjects}
                    onMouseEnter={() => { if (view === 'files') setHighlightedIndex(i) }}
                    style={{
                      height: 36,
                      display: 'flex',
                      alignItems: 'center',
                      paddingLeft: 0, paddingRight: 0,
                      borderRadius: 3,
                      position: 'relative',
                      cursor: 'pointer',
                      background: isHighlighted ? 'var(--rosetta-bg-default)' : 'transparent',
                      transition: 'background 0.08s ease',
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      left: 9, top: '50%', width: SP3, height: SP3,
                      transform: 'translateY(-50%)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--rosetta-fg-default)',
                    }}>
                      <ArrowLeftGlyph />
                    </div>
                    <span style={{
                      marginLeft: 9 + SP8, fontSize: 14, fontWeight: 500,
                      lineHeight: '22px', color: 'var(--rosetta-fg-default)',
                    }}>
                      {componentName}
                    </span>
                  </div>
                )
              }

              if (item.kind === 'folder') {
                const isOpen = expandedFolders.has(item.id)
                return (
                  <div
                    key={item.id}
                    onClick={() => { toggleFolder(item.id); inputRef.current?.focus() }}
                    onMouseEnter={() => { if (view === 'files') setHighlightedIndex(i) }}
                    style={{
                      height: 36, display: 'flex', alignItems: 'center',
                      paddingLeft: 0, paddingRight: 0,
                      borderRadius: 3, position: 'relative', cursor: 'pointer',
                      background: isHighlighted ? 'var(--rosetta-bg-default)' : 'transparent',
                      transition: 'background 0.08s ease',
                    }}
                  >
                    {/* Expand chevron — aligned under back arrow at left:9 */}
                    <div style={{
                      position: 'absolute', left: 9, top: '50%', width: SP3, height: SP3,
                      transform: `translateY(-50%) ${isOpen ? 'rotate(90deg)' : 'rotate(0deg)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--rosetta-fg-muted)',
                    }}>
                      <ChevronRightGlyph />
                    </div>
                    {/* Folder icon — aligned with file type glyphs */}
                    <div style={{
                      position: 'absolute', left: 9 + childIndent, top: '50%', width: SP3, height: SP3,
                      transform: 'translateY(-50%)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--rosetta-fg-muted)',
                    }}>
                      <FolderGlyph open={isOpen} />
                    </div>
                    <span style={{
                      marginLeft: 9 + childIndent + SP3 + SP1, fontSize: 14, fontWeight: 400,
                      lineHeight: '22px', color: 'var(--rosetta-fg-default)',
                    }}>
                      {item.name}
                    </span>
                  </div>
                )
              }

              // File row
              return (
                <div
                  key={item.id}
                  onClick={() => { if (item.fileId) { onSelectFile(item.fileId); onClose() } }}
                  onMouseEnter={() => { if (view === 'files') setHighlightedIndex(i) }}
                  style={{
                    height: 36, display: 'flex', alignItems: 'center',
                    paddingLeft: 0, paddingRight: 0,
                    borderRadius: 3, position: 'relative', cursor: 'pointer',
                    background: item.isActive
                      ? 'var(--rosetta-bg-inset)'
                      : isHighlighted ? 'var(--rosetta-bg-default)' : 'var(--rosetta-bg-base)',
                    transition: 'background 0.08s ease',
                  }}
                >
                  <div style={{
                    position: 'absolute', left: 9 + childIndent + nestedIndent, top: '50%', width: SP3, height: SP3,
                    transform: 'translateY(-50%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--rosetta-fg-muted)',
                  }}>
                    <FileTypeGlyph extension={item.extension} />
                  </div>
                  <span style={{
                    marginLeft: 9 + childIndent + nestedIndent + SP3 + SP1, fontSize: 14, fontWeight: 400,
                    lineHeight: '22px', flex: 1, overflow: 'hidden',
                    textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    color: item.isActive ? 'var(--rosetta-fg-muted)' : 'var(--rosetta-fg-default)',
                  }}>
                    {item.name}
                  </span>
                  {item.isActive && (
                    <span style={{
                      fontSize: 12, fontWeight: 400, lineHeight: '16px',
                      color: 'var(--rosetta-fg-muted)', flexShrink: 0, marginLeft: SP1, marginRight: SP3,
                    }}>
                      Currently editing
                    </span>
                  )}
                </div>
              )
            })}

            {visibleItems.length === 0 && searchQuery && (
              <div style={{
                padding: `${SP3}px ${SP2}px`, fontSize: 12, lineHeight: '16px',
                color: 'var(--rosetta-fg-muted)', textAlign: 'center',
              }}>
                No files matching "{searchQuery}"
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Keyboard shortcuts bar ── */}
      <KeyboardBar
        view={view}
        highlightedItem={view === 'files' ? visibleItems[highlightedIndex] : undefined}
        highlightedProject={view === 'projects' ? allProjects[highlightedIndex] : undefined}
        expandedFolders={expandedFolders}
      />
    </div>
  )
}

// ── Keyboard bar — contextual Enter label ─────────────────────────────────────

function KeyboardBar({
  view,
  highlightedItem,
  highlightedProject,
  expandedFolders,
}: {
  view: View
  highlightedItem?: DirectoryItem
  highlightedProject?: { id: string; name: string; isActive?: boolean; color?: string; thumbnail?: string; fileId?: string }
  expandedFolders: Set<string>
}) {
  // Determine the ENTER action label based on what's highlighted
  let enterLabel: string | null = null
  // Determine contextual left/right arrow label
  let arrowLabel: string | null = null
  let arrowDirection: 'left' | 'right' | null = null

  if (view === 'files' && highlightedItem) {
    if (highlightedItem.kind === 'back') {
      enterLabel = 'All Components'
      arrowLabel = 'All Components'
      arrowDirection = 'left'
    } else if (highlightedItem.kind === 'folder') {
      const isOpen = expandedFolders.has(highlightedItem.id)
      enterLabel = isOpen ? `Close ${highlightedItem.name}` : `Open ${highlightedItem.name}`
      if (isOpen) {
        arrowLabel = `Close ${highlightedItem.name}`
        arrowDirection = 'left'
      } else {
        arrowLabel = `Open ${highlightedItem.name}`
        arrowDirection = 'right'
      }
    } else if (highlightedItem.kind === 'file' && !highlightedItem.isActive) {
      enterLabel = `Open ${highlightedItem.name}`
    }
  } else if (view === 'projects' && highlightedProject) {
    enterLabel = `Open ${highlightedProject.name}`
  }

  return (
    <div style={{
      height: SP7,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      gap: SP1,
      padding: `0 ${SP2 + 1}px`,
      background: 'var(--rosetta-bg-default)',
      borderTop: '1px solid var(--rosetta-border-default)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP1 }}>
        <div style={{ display: 'flex', gap: 3, alignItems: 'center', padding: '3px 0' }}>
          <KeyCap><ArrowUpGlyph /></KeyCap>
          <KeyCap><ArrowDownGlyph /></KeyCap>
        </div>
        <span style={{ fontSize: 12, lineHeight: '16px', color: 'var(--rosetta-fg-muted)' }}>
          Select
        </span>
      </div>
      {arrowLabel && arrowDirection && (
        <div style={{ display: 'flex', alignItems: 'center', gap: SP1, marginLeft: SP2 - SP1 }}>
          <div style={{ display: 'flex', gap: 3, alignItems: 'center', padding: '3px 0' }}>
            <KeyCap>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={arrowDirection === 'right' ? { transform: 'rotate(180deg)' } : undefined}>
                <path d="M9.5 5.25H3.56L5.53 3.28L4.47 2.22L0.69 6L4.47 9.78L5.53 8.72L3.56 6.75H9.5V5.25Z" fill="currentColor" />
              </svg>
            </KeyCap>
          </div>
          <span style={{
            fontSize: 12,
            lineHeight: '16px',
            color: 'var(--rosetta-fg-muted)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {arrowLabel}
          </span>
        </div>
      )}
      {enterLabel && (
        <div style={{ display: 'flex', alignItems: 'center', gap: SP1, marginLeft: SP2 - SP1 }}>
          <div style={{ display: 'flex', gap: 3, alignItems: 'center', padding: '3px 0' }}>
            <KeyCapText>ENTER</KeyCapText>
          </div>
          <span style={{
            fontSize: 12,
            lineHeight: '16px',
            color: 'var(--rosetta-fg-muted)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {enterLabel}
          </span>
        </div>
      )}
    </div>
  )
}

// ── Key cap components ────────────────────────────────────────────────────────

function KeyCap({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 12,
      padding: 2,
      background: 'var(--rosetta-bg-muted)',
      borderBottom: '1px solid #D3D3D3',
      borderRadius: 2,
      color: 'var(--rosetta-fg-muted)',
    }}>
      {children}
    </div>
  )
}

function KeyCapText({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 12,
      padding: '2px 4px',
      background: 'var(--rosetta-bg-muted)',
      borderBottom: '1px solid #D3D3D3',
      borderRadius: 2,
      fontSize: 9.75,
      fontWeight: 500,
      lineHeight: '16px',
      letterSpacing: 0.75,
      color: 'var(--rosetta-fg-muted)',
    }}>
      {children}
    </div>
  )
}

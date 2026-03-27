import React from 'react'
import type { ComponentFile } from 'site-builder-foundation'

/**
 * File Tab Bar — sits above the code editor pane.
 *
 * Layout:
 *   [</> index.tsx] [styles.css] ...   |  🔄  +  ⚙
 *
 * Active tab has light background against the dark editor chrome.
 * Right side has refresh (re-run), add new file (+), and settings/prefs icons.
 */

interface FileTabBarProps {
  files: ComponentFile[]
  activeFileId: string
  onSelectFile: (fileId: string) => void
  onAddFile: () => void
  onRefresh: () => void
}

export default function FileTabBar({
  files,
  activeFileId,
  onSelectFile,
  onAddFile,
  onRefresh,
}: FileTabBarProps) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      height: 36,
      background: '#252526',
      borderBottom: '1px solid #1a1a1a',
      flexShrink: 0,
    }}>
      {/* File tabs */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {files.map(file => (
          <button
            key={file.id}
            onClick={() => onSelectFile(file.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '0 14px',
              height: 36,
              background: file.id === activeFileId ? '#1e1e1e' : 'transparent',
              border: 'none',
              borderRight: '1px solid #1a1a1a',
              color: file.id === activeFileId ? '#d4d4d4' : '#858585',
              fontSize: 12,
              fontFamily: 'inherit',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {file.isEntry && (
              <span style={{ opacity: 0.5, fontSize: 11 }}>&lt;/&gt;</span>
            )}
            {file.name}
          </button>
        ))}
      </div>

      {/* Action icons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2, padding: '0 8px' }}>
        <TabBarButton onClick={onRefresh} title="Refresh preview">
          <RefreshIcon />
        </TabBarButton>
        <TabBarButton onClick={onAddFile} title="Add file">
          <PlusIcon />
        </TabBarButton>
        <TabBarButton onClick={() => {}} title="Editor settings">
          <SlidersIcon />
        </TabBarButton>
      </div>
    </div>
  )
}

function TabBarButton({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode
  onClick: () => void
  title: string
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 28,
        height: 28,
        background: 'none',
        border: 'none',
        borderRadius: 4,
        color: '#858585',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}

function RefreshIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M11 3a5 5 0 1 0 1 4" />
      <path d="M11 1v3h-3" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M7 3v8M3 7h8" />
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

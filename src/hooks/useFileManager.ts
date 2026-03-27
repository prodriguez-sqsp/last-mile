import { useState, useCallback } from 'react'
import type { ComponentFile } from 'site-builder-foundation'

/**
 * Manages the multi-file state for a component.
 *
 * Responsibilities:
 * - Track list of files and which is active
 * - Add new files (+ button in FileTabBar)
 * - Rename files
 * - Delete files (with confirmation, prevent deleting last/entry file)
 * - Update file content (on editor change)
 * - Switch active file (tab click)
 *
 * File naming conventions:
 * - Entry file is always index.tsx
 * - Supporting files can be .tsx, .ts, .css, .json
 * - Language detection from extension
 */
export function useFileManager(initialFiles: ComponentFile[]) {
  const [files, setFiles] = useState<ComponentFile[]>(initialFiles)
  const [activeFileId, setActiveFileId] = useState(initialFiles[0]?.id ?? '')

  const activeFile = files.find(f => f.id === activeFileId) ?? null

  const updateFileContent = useCallback((fileId: string, content: string) => {
    setFiles(prev => prev.map(f => f.id === fileId ? { ...f, content } : f))
  }, [])

  const addFile = useCallback((name: string) => {
    const ext = name.split('.').pop() ?? 'tsx'
    const langMap: Record<string, string> = {
      tsx: 'typescript', ts: 'typescript', css: 'css', json: 'json', js: 'javascript'
    }
    const newFile: ComponentFile = {
      id: `file-${Date.now()}`,
      name,
      language: langMap[ext] ?? 'plaintext',
      content: '',
      isEntry: false,
    }
    setFiles(prev => [...prev, newFile])
    setActiveFileId(newFile.id)
  }, [])

  const deleteFile = useCallback((fileId: string) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === fileId)
      if (!file || file.isEntry || prev.length <= 1) return prev
      const next = prev.filter(f => f.id !== fileId)
      if (fileId === activeFileId) {
        setActiveFileId(next[0].id)
      }
      return next
    })
  }, [activeFileId])

  return {
    files,
    activeFile,
    activeFileId,
    setActiveFileId,
    updateFileContent,
    addFile,
    deleteFile,
  }
}

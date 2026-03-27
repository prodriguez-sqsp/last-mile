import React, { useRef } from 'react'
import Editor, { OnMount } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'

interface CodeEditorProps {
  code: string
  language: string
  onChange: (value: string) => void
}

export default function CodeEditor({ code, language, onChange }: CodeEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor

    // Define a clean light theme to match the demo
    monaco.editor.defineTheme('clean-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '0000FF' },
        { token: 'string', foreground: 'A31515' },
        { token: 'number', foreground: '098658' },
        { token: 'comment', foreground: '008000' },
        { token: 'type', foreground: '267F99' },
        { token: 'variable', foreground: '001080' },
        { token: 'function', foreground: '795E26' },
      ],
      colors: {
        'editor.background': '#FFFFFF',
        'editor.foreground': '#1E1E1E',
        'editor.lineHighlightBackground': '#FFFFFF',
        'editor.lineHighlightBorder': '#00000000',
        'editorLineNumber.foreground': '#BBBBC4',
        'editorLineNumber.activeForeground': '#1E1E1E',
        'editor.selectionBackground': '#ADD6FF80',
        'editorCursor.foreground': '#000000',
        'editorGutter.background': '#FFFFFF',
      },
    })
    monaco.editor.setTheme('clean-light')
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: '#FFFFFF',
      overflow: 'hidden',
    }}>
      <Editor
        height="100%"
        language={language === 'typescript' ? 'typescript' : language}
        value={code}
        onChange={(val) => onChange(val ?? '')}
        onMount={handleMount}
        options={{
          fontSize: 13,
          lineHeight: 20,
          fontFamily: "'Geist Mono', 'SF Mono', Consolas, monospace",
          fontWeight: '400',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          scrollbar: {
            vertical: 'hidden',
            horizontal: 'auto',
            useShadows: false,
          },
          padding: { top: 16, bottom: 16 },
          lineNumbers: 'on',
          lineNumbersMinChars: 3,
          glyphMargin: false,
          folding: false,
          renderLineHighlight: 'none',
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          overviewRulerBorder: false,
          contextmenu: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'off',
        }}
      />
    </div>
  )
}

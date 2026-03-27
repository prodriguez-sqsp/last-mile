import React from 'react'

/**
 * Component Preview pane — right side of the split view.
 *
 * Renders the user's component live with:
 * - Theme tokens injected as CSS custom properties
 * - Background matching the active section theme
 * - Responsive to breakpoint toggles
 *
 * Implementation approach:
 * - Phase 1 (prototype): Static preview with placeholder content
 * - Phase 2: iframe-based sandboxed rendering with hot reload
 * - Phase 3: Full React runtime with error boundaries
 *
 * The preview should feel like the component is placed on the actual site —
 * the section background, fonts, and color tokens should match what the
 * user would see in the published page.
 */

type Breakpoint = 'desktop' | 'tablet' | 'mobile'

interface ComponentPreviewProps {
  componentName: string
  themeCSS: string
  breakpoint: Breakpoint
}

const BREAKPOINT_WIDTHS: Record<Breakpoint, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
}

export default function ComponentPreview({
  componentName,
  themeCSS,
  breakpoint,
}: ComponentPreviewProps) {
  const width = BREAKPOINT_WIDTHS[breakpoint]

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f0f0f0',
      overflow: 'auto',
    }}>
      {/* Preview container — respects breakpoint width */}
      <div style={{
        width,
        maxWidth: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'width 0.3s ease',
      }}>
        {/* 
          Phase 2: Replace with sandboxed iframe
          
          <iframe
            srcDoc={generatePreviewHTML(code, themeCSS)}
            style={{ width: '100%', height: '100%', border: 'none' }}
            sandbox="allow-scripts"
          />
        */}
        <div style={{
          textAlign: 'center',
          color: '#999',
          fontSize: 14,
        }}>
          <div style={{
            width: 200,
            height: 200,
            background: 'hsl(350, 50%, 80%)',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            color: '#666',
            fontSize: 13,
          }}>
            {componentName}
          </div>
          <span style={{ fontSize: 12, color: '#aaa' }}>
            {breakpoint} — {width}
          </span>
        </div>
      </div>
    </div>
  )
}

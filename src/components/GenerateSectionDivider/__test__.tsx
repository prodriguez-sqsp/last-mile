import React, { useEffect, useState } from 'react'
import GenerateSectionDivider from './index'
import type { PipelinePhase } from '../../hooks/useIdeaGeneration'

const PHASES: PipelinePhase[] = [
  'idle',
  'preflight',
  'briefs-ready',
  'requesting',
  'streaming',
  'applying',
  'complete',
  'error',
]

/**
 * Standalone test page for `<GenerateSectionDivider>`. Mount via
 * `?test=generate` URL param.
 *
 * Stubs the parent's pipeline state — `generating` and `phase` are
 * controlled by buttons in a debug strip at the top. Anchor is
 * vertically centered in the viewport, horizontally centered too.
 *
 * Verify (Phase A acceptance bar):
 *   - State machine: closed → opening → open → collapsing → thinking →
 *     reopening → open-followup transitions all visible
 *   - Click AI icon → pill unfurls to 560 wide
 *   - Type prompt → submit-disabled flips active
 *   - Click submit → pill collapses to 54 wide (becomes orb shape)
 *   - Toggle `phase=complete` → pill reopens at SAME position with
 *     "Preview a variant or ask a follow-up" placeholder
 *   - Click outside / Esc dismisses (only in open / open-followup)
 *   - Pixel-shift audit: AI icon center vs. open pill center vs.
 *     collapsed pill center — all share the same screen coords
 */
export default function GenerateSectionDividerTestPage() {
  const [generating, setGenerating] = useState(false)
  const [phase, setPhase] = useState<PipelinePhase>('idle')
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null)
  const [submittedPrompt, setSubmittedPrompt] = useState<string | null>(null)

  useEffect(() => {
    const update = () =>
      setAnchor({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const handleSubmit = (prompt: string) => {
    setSubmittedPrompt(prompt)
    setGenerating(true)
    setPhase('preflight')
  }

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#fdf6f6',
        position: 'relative',
        fontFamily: 'Clarkson, sans-serif',
      }}
    >
      {/* Debug strip */}
      <div
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          zIndex: 9999,
          background: '#fff',
          border: '1px solid #ccc',
          borderRadius: 8,
          padding: 12,
          display: 'flex',
          gap: 12,
          flexDirection: 'column',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          fontSize: 13,
          minWidth: 320,
        }}
      >
        <div style={{ fontWeight: 600 }}>GenerateSectionDivider — Phase A test</div>
        <div>
          <strong>generating:</strong> {String(generating)}{' '}
          <button onClick={() => setGenerating((v) => !v)}>toggle</button>
        </div>
        <div>
          <strong>phase:</strong> {phase}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
            {PHASES.map((p) => (
              <button
                key={p}
                onClick={() => setPhase(p)}
                style={{
                  padding: '2px 6px',
                  fontSize: 11,
                  background: phase === p ? '#0072f0' : '#eee',
                  color: phase === p ? '#fff' : '#333',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div>
          <strong>last submit:</strong> {submittedPrompt ?? '—'}
        </div>
        <div style={{ fontSize: 11, color: '#666' }}>
          anchor: {anchor ? `${Math.round(anchor.x)}, ${Math.round(anchor.y)}` : '—'}
        </div>
      </div>

      {/* Crosshair at the anchor for the pixel-shift audit */}
      {anchor && (
        <>
          <div
            style={{
              position: 'fixed',
              top: anchor.y,
              left: 0,
              right: 0,
              height: 1,
              background: 'rgba(0,114,240,0.3)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
          <div
            style={{
              position: 'fixed',
              left: anchor.x,
              top: 0,
              bottom: 0,
              width: 1,
              background: 'rgba(0,114,240,0.3)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        </>
      )}

      <GenerateSectionDivider
        dividerIndex={0}
        generating={generating}
        phase={phase}
        anchor={anchor}
        onPromptSubmit={handleSubmit}
        onAddSectionClick={() => alert('Add Section click — picker dropdown TBD')}
      />
    </div>
  )
}

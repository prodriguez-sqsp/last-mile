import React, { useState, useEffect, useRef, type CSSProperties } from 'react'
import type { IdeaItem } from '../../hooks/useIdeaGeneration'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

// ── Iframe shims: JS libraries + site theme CSS ─────────────────────────────

const IFRAME_JS_SHIMS = `<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"><\/script>`

// Schema update listener — receives postMessage from parent to update CSS custom properties
const IFRAME_SCHEMA_SHIM = `<script>
window.addEventListener('message', function(e) {
  if (e.data && e.data.type === 'schema-update') {
    var props = e.data.properties;
    for (var key in props) {
      if (props.hasOwnProperty(key)) {
        document.documentElement.style.setProperty(key, props[key]);
      }
    }
  }
});
<\/script>`

const IFRAME_SITE_CSS = `<style>
@font-face {
  font-family: 'Clarkson';
  src: local('Clarkson');
}
:root {
  /* Site context variables */
  --rosetta-fg-default: #0E0E0E;
  --rosetta-fg-muted: #666666;
  --rosetta-bg-base: #FFFFFF;
  --rosetta-bg-default: #F5F5F5;
  --rosetta-border-default: #E7E7E7;
  --font-family-heading: Clarkson, Helvetica, sans-serif;
  --font-family-body: Clarkson, Helvetica, sans-serif;
  --font-family-header: Clarkson, Helvetica, sans-serif;
  --accent-hsl: 350, 60%, 65%;
  --lightaccent-hsl: 10, 50%, 75%;
  --color-primary-hsl: 207, 100%, 47%;
  --color-paragraph: #0E0E0E;
  --c-bg: #FFFFFF;
  --s-font-sm: 12px;
  --border-width: 1px;
  /* System prompt expected variables */
  --brand-font-display: Clarkson, Helvetica, sans-serif;
  --font-brand: Clarkson, Helvetica, sans-serif;
  --brand-dark: #0E0E0E;
  --brand-bg-alt: #F5F5F5;
  --brand-accent: #c48988;
  --brand-salmon: #c48988;
  --brand-rose: #d4a099;
  --brand-coral: #ff6b6b;
  --background-color: #FFFFFF;
}
html, body {
  font-family: Clarkson, Helvetica, sans-serif;
  color: #0E0E0E;
  margin: 0;
}
</style>`

export function wrapSrcdoc(html: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  // Fix image paths: /images/public/path → absolute dev server URL
  let patched = html
    .replace(/\/images\/public\/assets\//g, origin + '/assets/')
    .replace(/\/images\/public\//g, origin + '/')
  const shims = IFRAME_JS_SHIMS + IFRAME_SCHEMA_SHIM + IFRAME_SITE_CSS
  if (patched.includes('<head>')) {
    return patched.replace('<head>', '<head>' + shims)
  }
  return shims + patched
}

// ── Skeleton shimmer ─────────────────────────────────────────────────────────

function SkeletonCard({ index = 0 }: { index?: number }) {
  const [entered, setEntered] = useState(false)
  useEffect(() => { requestAnimationFrame(() => setEntered(true)) }, [])
  return (
    <div style={{
      ...cardStyle,
      ...shimmerBlock,
      aspectRatio: '16/9',
      opacity: entered ? 1 : 0,
      transform: entered ? 'scale(1)' : 'scale(0.95)',
      transformOrigin: 'center',
      transition: `opacity 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms`,
    }} />
  )
}

// ── Idea Card ────────────────────────────────────────────────────────────────

function IdeaCard({ idea, onSelect, index = 0 }: { idea: IdeaItem; onSelect: (rect: DOMRect) => void; index?: number }) {
  const [previewReady, setPreviewReady] = useState(false)
  const [entered, setEntered] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const [cardW, setCardW] = useState(0)

  useEffect(() => { requestAnimationFrame(() => setEntered(true)) }, [])

  useEffect(() => {
    if (idea.htmlContent && !idea._partial) {
      setPreviewReady(true)
    }
  }, [idea.htmlContent, idea._partial])

  useEffect(() => {
    if (!cardRef.current) return
    const obs = new ResizeObserver(([entry]) => {
      setCardW(entry.contentRect.width)
    })
    obs.observe(cardRef.current)
    return () => obs.disconnect()
  }, [])

  const iframeW = 1200
  const iframeH = 800
  const scale = cardW > 0 ? cardW / iframeW : 0.3

  return (
    <div
      ref={cardRef}
      onClick={() => {
        const rect = cardRef.current?.getBoundingClientRect()
        if (rect) onSelect(rect)
      }}
      style={{
        ...cardStyle,
        cursor: 'pointer',
        aspectRatio: '16/9',
        padding: 0,
        position: 'relative',
        opacity: entered ? 1 : 0,
        transform: entered ? 'scale(1)' : 'scale(0.95)',
        transformOrigin: 'center',
        transition: `opacity 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms, box-shadow 0.2s ease`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0px 12px 28px 0px rgba(0,0,0,0.1), 0px 4px 10px 0px rgba(0,0,0,0.06)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = cardStyle.boxShadow as string
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      {previewReady && idea.htmlContent ? (
        <iframe
          srcDoc={wrapSrcdoc(idea.htmlContent)}
          sandbox="allow-scripts"
          style={{
            border: 'none',
            width: iframeW,
            height: iframeH,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            pointerEvents: 'none',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
          title={idea.title || 'Idea preview'}
        />
      ) : (
        <div style={{ ...shimmerBlock, width: '100%', height: '100%', borderRadius: 8 }} />
      )}
    </div>
  )
}

// ── Carousel ─────────────────────────────────────────────────────────────────

interface IdeaCarouselProps {
  ideas: IdeaItem[]
  isGenerating: boolean
  error?: string | null
  isExiting?: boolean
  onDismiss: () => void
  onSelectIdea?: (idea: IdeaItem, cardRect: DOMRect) => void
}

export default function IdeaCarousel({ ideas, isGenerating, error, isExiting: exitingProp = false, onSelectIdea, onDismiss }: IdeaCarouselProps) {
  const hasFiredDismiss = useRef(false)

  // When isExiting becomes true: cards fade out, then call onDismiss
  useEffect(() => {
    if (!exitingProp || hasFiredDismiss.current) return
    hasFiredDismiss.current = true
    // After cards fade out (300ms), fire dismiss so AddSectionDivider collapses
    setTimeout(() => onDismiss(), 300)
  }, [exitingProp, onDismiss])

  const exiting = exitingProp

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      background: '#E7E7E7',
      zIndex: 10,
    }}>
      {/* Inner shadow at top */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 40,
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.02) 30%, transparent 100%)',
        pointerEvents: 'none',
        zIndex: 1,
      }} />

      {/* Error message */}
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 320,
          fontFamily: CLARKSON,
          fontSize: 13,
          color: '#ff6b6b',
        }}>
          {error}
        </div>
      )}

      {/* Card grid */}
      {!error && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 12,
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          height: '100%',
          alignContent: 'center',
          opacity: exiting ? 0 : 1,
          transform: exiting ? 'scale(0.95)' : 'scale(1)',
          transformOrigin: 'center',
          transition: 'opacity 300ms ease-out, transform 300ms ease-out',
        }}>
          {isGenerating && ideas.length === 0
            ? [0, 1, 2].map(i => <SkeletonCard key={i} index={i} />)
            : [0, 2, 4].map((pos, i) => {
                const idea = ideas.find(item => item.position === pos)
                if (idea) return <IdeaCard key={pos} idea={idea} onSelect={(rect) => onSelectIdea?.(idea, rect)} index={i} />
                if (isGenerating) return <SkeletonCard key={pos} index={i} />
                return null
              })
          }
        </div>
      )}

      {/* Inner shadow at bottom */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 40,
        background: 'linear-gradient(to top, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.02) 30%, transparent 100%)',
        pointerEvents: 'none',
        zIndex: 1,
      }} />
    </div>
  )
}

// ── Shared styles ────────────────────────────────────────────────────────────

const cardStyle: CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 8,
  boxShadow: '0px 9px 20px 0px rgba(0,0,0,0.05), 0px 2px 6px 0px rgba(0,0,0,0.04)',
  overflow: 'hidden',
}

const shimmerBlock: CSSProperties = {
  borderRadius: 8,
  background: 'linear-gradient(90deg, #E7E7E7 25%, #F0F0F0 50%, #E7E7E7 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.5s ease-in-out infinite',
}

// Inject shimmer keyframes once
if (typeof document !== 'undefined' && !document.getElementById('idea-shimmer-style')) {
  const style = document.createElement('style')
  style.id = 'idea-shimmer-style'
  style.textContent = `@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
input[placeholder="Make it real"] + button { display: none !important; }`
  document.head.appendChild(style)
}

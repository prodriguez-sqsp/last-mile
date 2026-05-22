import React, { useState, useCallback, useRef, useEffect, useMemo, type CSSProperties } from 'react'
import ReactDOM from 'react-dom'
import type { ComponentFile } from 'site-builder-foundation'
import SiteToolbarV2 from './components/SiteToolbarV2'
import BeaconChat, { type BeaconState } from './components/BeaconChat'
import { evaluateBeaconResponse } from './pipeline/beaconResponses'
import { nearestSeamToViewportCenter } from './utils/nearestSeam'
import type { SeamDescriptor } from './hooks/useDiscoveredSeams'
import {
  BlockAnnotationBar,
  SectionWrapper,
  HeaderSectionWrapper,
  FluidEngineGrid,
  feRowsHeight,
  feSnapHeight,
  feSnapTop,
  FE_ROW_GAP,
  feBrickWidth,
  feBrickHeight,
  useBlockDrag,
  BlockHover,
  PortaledAnnotationBar,
  GridOverlay,
  HANDLE_POSITIONS,
  SiteThemes,
  useSiteThemes,
  emitButtonPackCSS,
  EditIcon,
} from 'site-builder-foundation'
import type { SectionThemeId, ButtonPack } from 'site-builder-foundation'
import { useFileManager } from './hooks/useFileManager'
import IDEPanel from './components/IDEPanel'
import IdeaCarousel from './components/IdeaCarousel'
import { wrapSrcdoc } from './components/IdeaCarousel'
import PreviewMode from './components/PreviewMode'
import SectionToolbar from './components/SectionToolbar'
import type { PreviewState, Annotation } from './components/PreviewMode/types'
import { parseSectionTheme, assignDefaultTheme, ensureSectionThemeAttr, setSectionThemeAttr } from './utils/sectionThemeAssignment'
import { emitTunedSectionThemeCSS } from './utils/tunedSectionThemes'
import { canonicalizeImageUrls } from './utils/canonicalizeImageUrls'
import { sanitizeSectionBackground } from './utils/sanitizeSectionBackground'
import PromptPill from './components/PromptPill'
import VariantsCounter, { VARIANTS_COUNTER_CSS } from './components/VariantsCounter'
import SubmitTooltip, { SUBMIT_TOOLTIP_CSS } from './components/SubmitTooltip'
import ThinkingStatusRow from './components/ThinkingStatusRow'
import SeamRail from './components/SeamRail'
import PageNameDropdown from './components/PageNameDropdown'
import RiverHomepage, { RiverHero, RiverValueProps, RiverTestimonial, RiverPrograms, RiverInstructor, RiverStories, RiverFaq, RiverOffer, RiverFooter, RiverAfterDiv2 } from './components/RiverHomepage'
import { SITE_PAGES, getSitePage, loadActivePageId, saveActivePageId, loadRiverPdpSlug, saveRiverPdpSlug, SitePageContext, useSitePage, type SitePageId, type StarterSuggestion } from './utils/sitePages'
import ProductDetailPage from './components/river/ProductDetailPage'
import ProgramsPage from './components/river/ProgramsPage'
import CreditModule from './components/CreditModule'
import DebugPanel from './components/DebugPanel'
import { useDebugFlags } from './utils/debugFlags'
import AddSectionButton from './components/GenerateSectionDivider/AddSectionButton'
import { BeaconBgIcon } from './components/GenerateSectionDivider/icons'
import { useHeroMaskMorph } from './hooks/useHeroMaskMorph'
import { useIdeaGeneration } from './hooks/useIdeaGeneration'
import { buildSeamKey, useDiscoveredSeams } from './hooks/useDiscoveredSeams'
import { usePromptEvaluation, type ClarifyingQuestion, type ClarifyingAnswer } from './hooks/usePromptEvaluation'
import ClarifyingQuestions from './components/ClarifyingQuestions'
import turleyContextJson from '../turley.context.json'
import riverContextJson from '../river.context.json'
import type { SiteContext } from './pipeline/types'
import { getPositionsForPage } from './pipeline/types'
import { useSchemaParser } from './hooks/useSchemaParser'
import { useContainerStyles } from './hooks/useContainerStyles'
import { transformIdeaToComponent, buildSchemaUpdateMessage, inferBindings, ensureCssVarBindings, expandListDefaults } from './utils/ideaToComponent'
import { buildContainerTransform, anchorToTransformOrigin, isListField } from './types/schema-extensions'
import type { TabbedSchemaField, AnySchemaField, TabbedListSchemaField, TabbedComponentSchema } from './types/schema-extensions'
import DitheringShader from './components/DitheringShader'
import { FaRegImages } from 'react-icons/fa'
import { FiGrid } from 'react-icons/fi'
import { CgShoppingCart } from 'react-icons/cg'
import { Analytics } from '@vercel/analytics/react'

// ── Auto-enter PreviewMode gate ──────────────────────────────────────────
// Pure predicate so the effect's dependency array stays small and the
// gating logic stays inspectable. Raquel runs a 1-variant pipeline; the
// other pages (river / river-pdp / river-programs) keep the click-to-
// preview model.
function shouldAutoEnterPreview(
  activePageId: SitePageId,
  ideas: { position?: number; _partial?: boolean; htmlContent?: string }[],
  completedPositions: number[],
): boolean {
  if (activePageId !== 'raquel') return false
  if (ideas.length !== 1) return false
  const idea = ideas[0]
  if (!idea || idea.position === undefined) return false
  if (idea._partial === true) return false
  if (!idea.htmlContent) return false
  return completedPositions.includes(idea.position)
}

// ── Black confetti — fires on unwired actions as a prototype affordance ───────

function spawnBlackConfetti(e: React.MouseEvent) {
  const x = e.clientX
  const y = e.clientY
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('div')
    el.style.cssText = `
      position: fixed; width: 6px; height: 6px; pointer-events: none; z-index: 99999;
      background: #0E0E0E; left: ${x}px; top: ${y}px;
    `
    const angle = Math.random() * Math.PI * 2
    const v = 60 + Math.random() * 100
    const vx = Math.cos(angle) * v
    const vy = Math.sin(angle) * v
    el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${vx}px,${vy}px) scale(0)`, opacity: 0 },
    ], { duration: 500 + Math.random() * 300, easing: 'cubic-bezier(0,0.5,0.5,1)', fill: 'forwards' })
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 900)
  }
}

// ── Figma assets ──────────────────────────────────────────────────────────────

// Adrienne Raquel portrait used in the code block
const ADRIENNE_PHOTO = '/assets/adrienne.png'
// Sudospace logotype — custom SVG (monogram + wordmark)
function SudospaceLogo({ fill = 'white' }: { fill?: string }) {
  return (
    <svg width="188" height="32" viewBox="0 0 221 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M53.8662 7.73376C57.1327 7.73378 59.1323 9.42207 59.4658 12.0219L56.7998 12.2445C56.4665 10.9112 55.5106 10.1332 53.7773 10.1332C52.1551 10.1332 51.1777 10.9779 51.1777 12.1556C51.1778 13.4888 52.2884 13.9109 54.1104 14.4886L55.2441 14.8441C58.1107 15.733 59.8661 16.6222 59.8662 19.3998C59.8662 22.3776 57.3771 24.3558 53.8438 24.3558C50.5551 24.3558 48.2221 22.8222 47.7109 19.7113L50.4219 19.4662C50.733 21.0439 51.9994 22.0218 53.9326 22.0219C55.8437 22.0219 56.9551 21.0444 56.9551 19.6C56.9551 18.1556 55.8218 17.778 53.9775 17.267L52.7773 16.933C49.9329 16.133 48.1992 14.8442 48.1992 12.3109C48.1993 9.64433 50.3774 7.73376 53.8662 7.73376ZM65.4932 17.7777C65.4932 20.6666 66.8486 22.0667 69.1152 22.0668C71.3819 22.0668 72.7373 20.6666 72.7373 17.7777V8.04431H75.5371V17.8441C75.5371 22.4663 73.1152 24.3558 69.1152 24.3558C65.1153 24.3558 62.6934 22.4663 62.6934 17.8441V8.04431H65.4932V17.7777ZM103.025 7.73376C107.848 7.73376 111.048 11.1777 111.048 16.0443C111.048 20.8665 107.959 24.3109 103.048 24.3109C98.159 24.3109 95.0479 20.8665 95.0479 16.0443C95.0479 11.2 98.2033 7.73385 103.025 7.73376ZM120.103 7.84998C121.739 7.84998 123.021 8.24774 123.95 8.99939C124.923 9.75124 125.454 10.8135 125.631 12.0961L122.978 12.3168C122.801 11.6535 122.491 11.1669 122.005 10.7689C121.518 10.4151 120.854 10.2386 119.97 10.2386C119.174 10.2387 118.555 10.415 118.068 10.8129C117.582 11.2109 117.405 11.6537 117.405 12.2728C117.405 12.6265 117.449 12.8916 117.582 13.1127C117.715 13.3338 117.892 13.5552 118.157 13.6879C118.422 13.8647 118.688 13.9976 119.086 14.1302C119.44 14.2629 119.838 14.3951 120.324 14.5277L121.43 14.8822C122.137 15.1033 122.756 15.324 123.331 15.5892C123.906 15.8103 124.392 16.1203 124.746 16.474C125.144 16.8278 125.454 17.2261 125.675 17.6683C125.896 18.1548 125.984 18.7296 125.984 19.3929C125.984 20.1447 125.852 20.8083 125.543 21.3832C125.233 22.0022 124.835 22.4888 124.305 22.931C123.774 23.3733 123.154 23.6835 122.446 23.9047C121.739 24.1257 120.899 24.2582 120.059 24.2582C118.422 24.2582 117.095 23.8596 115.989 23.1078C114.928 22.356 114.221 21.2062 114 19.6586L116.653 19.4369C116.83 20.233 117.184 20.853 117.803 21.2953C118.378 21.7375 119.175 21.9584 120.147 21.9584C121.12 21.9583 121.828 21.7374 122.358 21.2953C122.889 20.853 123.154 20.2773 123.154 19.5697C123.154 19.2163 123.066 18.907 122.934 18.6859C122.801 18.4649 122.579 18.2436 122.358 18.0668C122.093 17.8899 121.783 17.757 121.43 17.6244C121.076 17.4917 120.634 17.4026 120.191 17.2699L118.997 16.9603C118.29 16.7835 117.671 16.5186 117.096 16.2533C116.521 15.9879 116.078 15.6777 115.68 15.2797C115.282 14.9259 114.973 14.4837 114.796 13.9974C114.575 13.5109 114.486 12.9799 114.486 12.3607C114.486 11.6976 114.619 11.0787 114.884 10.5482C115.149 9.97331 115.503 9.53022 115.989 9.1322C116.476 8.73416 117.051 8.42462 117.759 8.20349C118.466 7.9824 119.218 7.85 120.103 7.84998ZM167.337 7.84998C169.062 7.85002 170.521 8.24827 171.671 9.04431C172.821 9.84038 173.661 10.9021 174.147 12.2289L171.361 12.7592C170.963 11.9633 170.433 11.3001 169.77 10.8578C169.106 10.4155 168.265 10.1498 167.292 10.1498C166.496 10.1498 165.833 10.2826 165.214 10.5922C164.595 10.9017 164.108 11.2997 163.666 11.8304C163.268 12.3612 162.914 12.9802 162.692 13.6879C162.471 14.3955 162.383 15.1474 162.383 15.9877C162.383 16.828 162.516 17.5799 162.737 18.2875C162.958 18.995 163.312 19.6142 163.71 20.1449C164.152 20.6756 164.683 21.0739 165.258 21.3392C165.833 21.6046 166.585 21.7816 167.381 21.7816C168.398 21.7816 169.238 21.516 169.901 21.0297C170.565 20.5432 171.096 19.9238 171.45 19.2162L174.147 19.7914C173.882 20.4104 173.573 20.9854 173.175 21.516C172.777 22.0467 172.29 22.533 171.715 22.931C171.14 23.329 170.476 23.6393 169.725 23.9047C168.973 24.1699 168.133 24.2582 167.204 24.2582C166.054 24.2582 164.948 24.0371 164.02 23.639C163.047 23.241 162.25 22.666 161.587 21.9584C160.924 21.2508 160.393 20.3662 160.039 19.349C159.685 18.3319 159.509 17.2705 159.509 16.0765C159.509 14.9266 159.685 13.8203 160.039 12.8031C160.393 11.786 160.924 10.9455 161.632 10.1937C162.295 9.44204 163.136 8.86709 164.108 8.46912C165.081 8.07114 166.143 7.84998 167.337 7.84998ZM84.5498 8.04431C86.9273 8.04436 88.8603 8.57791 90.2158 9.59998C91.9491 10.9111 92.8389 13.0444 92.8389 15.8666C92.8389 18.311 92.1715 20.3782 90.7715 21.8226C89.4381 23.2002 87.3935 24.0004 84.5049 24.0004H79.3496V8.04431H84.5498ZM135.685 8.26013C136.749 8.26013 137.636 8.39293 138.39 8.61462C139.143 8.8363 139.72 9.19085 140.163 9.63416C140.606 10.0775 140.917 10.6096 141.139 11.1859C141.316 11.7623 141.449 12.4281 141.449 13.0931C141.449 13.9354 141.316 14.6448 141.05 15.2211C140.784 15.7975 140.385 16.3298 139.853 16.7289C139.321 17.1278 138.7 17.4383 137.99 17.6156C137.237 17.7929 136.439 17.9251 135.508 17.9252H132.714V24.0004H129.965V8.26013H135.685ZM157.426 23.2484V24.0004H154.684L153.093 19.4906H146.283L144.691 24.0004H142.128V23.2484H142.172L147.787 8.26013H151.942L157.426 23.2484ZM188.047 10.6849H180.552V14.7855H187.519V17.1664H180.552V21.5746H188.18V24.0004H177.862V8.26013H188.047V10.6849ZM103.003 10.1107C99.8254 10.1109 97.9141 12.6227 97.9141 16.0004C97.9142 19.4001 99.8478 21.9329 103.025 21.933C106.203 21.933 108.137 19.4219 108.137 16.0219C108.137 12.5776 106.203 10.1107 103.003 10.1107ZM82.127 21.6H84.5498C87.8163 21.5999 89.9277 19.9777 89.9277 15.9779C89.9277 12.1335 88.2162 10.4223 83.6387 10.4222H82.127V21.6ZM149.157 11.3549C149.069 11.6201 148.98 11.8853 148.848 12.1947C148.759 12.5042 148.627 12.8583 148.494 13.2562C148.362 13.654 148.185 14.096 148.008 14.6263L147.124 17.1469H152.341L151.501 14.6263C151.147 13.654 150.882 12.8585 150.705 12.2396C150.528 11.6206 150.306 11.0893 150.174 10.6029H149.423C149.334 10.8682 149.246 11.0896 149.157 11.3549ZM132.626 15.5756H135.33C135.818 15.5756 136.261 15.5314 136.66 15.4427C137.059 15.3541 137.414 15.2207 137.725 15.0433C138.035 14.8661 138.256 14.6005 138.434 14.2904C138.611 13.9801 138.7 13.5807 138.7 13.0931C138.7 12.6054 138.611 12.2062 138.434 11.8959C138.256 11.5856 138.035 11.3193 137.725 11.142C137.414 10.9646 137.104 10.8312 136.66 10.7426C136.261 10.6539 135.818 10.6097 135.33 10.6097H132.626V15.5756Z" fill={fill} />
      <path d="M32.4383 23.2559C34.3841 23.2558 36.1972 22.5037 37.5682 21.1328C40.3544 18.3023 40.3544 13.7026 37.5682 10.8721L26.8211 0.125L24.8758 2.07129L35.6229 12.8184C36.463 13.6586 36.949 14.809 36.949 16.0029C36.9489 17.1967 36.4628 18.3463 35.6229 19.1865C33.8538 20.9556 31.0228 20.9556 29.2537 19.1865L16.782 6.71484L14.8358 8.66113L27.3074 21.1328C28.6785 22.5038 30.4923 23.2559 32.4383 23.2559ZM33.4549 15.0742L20.9832 2.60156C19.6123 1.23076 17.7991 0.479536 15.8533 0.479492C13.9074 0.479492 12.0935 1.23054 10.7225 2.60156L9.74981 3.5752L11.6961 5.52051L12.6688 4.54785C14.4378 2.77879 17.2688 2.77879 19.0379 4.54785L31.5096 17.0195L33.4549 15.0742ZM15.1453 29.9336L4.3543 19.1865C2.5854 17.4175 2.58532 14.5874 4.3543 12.8184C6.12332 11.0493 8.9534 11.0494 10.7225 12.8184L23.1951 25.29L25.1404 23.3438L12.7127 10.917C11.3417 9.54598 9.52878 8.79395 7.58282 8.79395C5.63685 8.79395 3.82396 9.54597 2.45294 10.917C-0.377532 13.7033 -0.377551 18.3023 2.45294 21.1328L13.2 31.8799L15.1453 29.9336ZM24.1678 31.5264C26.1136 31.5264 27.9267 30.7742 29.2977 29.4033L30.2713 28.4307L28.325 26.4844L27.3524 27.457C26.5121 28.2973 25.3619 28.7842 24.1678 28.7842C22.9737 28.7842 21.8235 28.2973 20.9832 27.457L8.51153 14.9854L6.56524 16.9316L19.0379 29.4033C20.4089 30.7742 22.2219 31.5264 24.1678 31.5264Z" fill={fill} />
    </svg>
  )
}

// River wordmark — matches the demo's plain-text "River Golf Training" header
// (Geist 400, no letter-spacing, sentence case). Fills with currentColor so
// the in-canvas nav can theme it via var(--color-heading).
function RiverWordmark({ fill = 'currentColor' }: { fill?: string }) {
  return (
    <span
      style={{
        fontFamily: "'Geist', 'Helvetica Neue', sans-serif",
        fontSize: 18,
        fontWeight: 400,
        letterSpacing: '0.005em',
        color: fill,
        lineHeight: 1,
        userSelect: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      River Golf Training
    </span>
  )
}

// Map sitePages.brandWordmark → React element. Keeps the in-canvas nav
// agnostic about which logo it's rendering.
function BrandWordmark({ kind, fill }: { kind: 'sudospace' | 'river'; fill?: string }) {
  if (kind === 'river') return <RiverWordmark fill={fill ?? 'var(--color-heading)'} />
  return <SudospaceLogo fill={fill ?? 'white'} />
}

// ── Starter code ─────────────────────────────────────────────────────────────

const STARTER_CODE = `import React from 'react'

export const schema = {
  image: {
    type: 'string',
    label: 'Image',
    defaultValue: '${ADRIENNE_PHOTO}'
  },
  imageSize: {
    type: 'number',
    label: 'Image Size',
    defaultValue: 300,
    min: 100,
    max: 600,
    step: 10,
    tab: 'design'
  }
}

export default function HeroImage({
  image = schema.image.defaultValue,
  imageSize = schema.imageSize.defaultValue
}) {
  return (
    <div style={{ position: 'relative', width: imageSize, height: imageSize }}>
      <img
        src={image}
        alt=""
        style={{
          width: '100%', height: '100%',
          objectFit: 'cover',
          cursor: 'pointer'
        }}
      />
    </div>
  )
}
`

const initialFiles: ComponentFile[] = [
  {
    id: 'file-1',
    name: 'index.tsx',
    language: 'typescript',
    content: STARTER_CODE,
    isEntry: true,
  },
  {
    id: 'file-2',
    name: 'styles.css',
    language: 'css',
    content: `.image-skewed-mask {
  position: relative;
  width: 100%;
  height: 100%;
}

.image-skewed-mask__image-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  clip-path: polygon(
    23.6238% 25.712%,
    87.2823% 18.0084%,
    76.3762% 74.288%,
    12.7177% 81.9916%
  );
}

.image-skewed-mask__image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.3);
  transform-origin: top center;
}

/* Entrance reveal */
@keyframes heroRevealIn {
  0%   { transform: scaleX(0); opacity: 0; }
  100% { transform: scaleX(1); opacity: 1; }
}

.hero-mask-entrance {
  animation: heroRevealIn 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.9s both;
}
`,
    isEntry: false,
  },
  {
    id: 'file-3',
    name: 'maskMorph.ts',
    language: 'typescript',
    content: `// 3D rotation matrix → clip-path polygon projection
// Drives continuously morphing mask via requestAnimationFrame

const SPAN = 38
const topLeft = [-SPAN, -SPAN, -SPAN]
const topRight = [SPAN, -SPAN, -SPAN]

function dot(a: number[], b: number[]) {
  return a.reduce((sum, v, i) => sum + v * b[i], 0)
}

function buildMatrix(rotX: number, rotY: number, rotZ: number) {
  const cx = Math.cos(rotX), sx = Math.sin(rotX)
  const cy = Math.cos(rotY), sy = Math.sin(rotY)
  const cz = Math.cos(rotZ), sz = Math.sin(rotZ)
  return {
    row0: [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz],
    row1: [cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz],
  }
}

export function animate(el: HTMLElement) {
  function update(t: number) {
    const s = t / 1000
    const rotX = 0.12 * Math.sin(s * 0.53) + 0.07 * Math.sin(s * 0.89 + 1.3)
    const rotY = 0.14 * Math.sin(s * 0.41 + 0.7) + 0.08 * Math.sin(s * 0.73 + 2.1)
    const rotZ = 0.10 * Math.sin(s * 0.61 + 1.9) + 0.06 * Math.sin(s * 1.03 + 0.4)

    const { row0, row1 } = buildMatrix(rotX, rotY, rotZ)
    const tlX = dot(row0, topLeft) + 50
    const tlY = dot(row1, topLeft) + 50
    const trX = dot(row0, topRight) + 50
    const trY = dot(row1, topRight) + 50

    el.style.clipPath = \`polygon(
      \${tlX.toFixed(4)}% \${tlY.toFixed(4)}%,
      \${trX.toFixed(4)}% \${trY.toFixed(4)}%,
      \${(100 - tlX).toFixed(4)}% \${(100 - tlY).toFixed(4)}%,
      \${(100 - trX).toFixed(4)}% \${(100 - trY).toFixed(4)}%
    )\`
    requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
}
`,
    isEntry: false,
  },
  {
    id: 'file-4',
    name: 'schema.json',
    language: 'json',
    content: `{
  "image": {
    "type": "string",
    "label": "Image",
    "defaultValue": "/assets/adrienne.png"
  },
  "maskSpeed": {
    "type": "number",
    "label": "Morph Speed",
    "defaultValue": 1,
    "min": 0.1,
    "max": 3,
    "step": 0.1
  },
  "maskSpan": {
    "type": "number",
    "label": "Mask Size",
    "defaultValue": 38,
    "min": 20,
    "max": 48,
    "step": 1
  }
}
`,
    isEntry: false,
  },
  {
    id: 'file-assets-placeholder',
    name: 'assets/adrienne.png',
    language: 'plaintext',
    content: '',
    isEntry: false,
  },
  {
    id: 'file-utils-placeholder',
    name: 'utils/confetti.ts',
    language: 'typescript',
    content: `import type { ConfettiOptions } from '../types'

export function spawnConfetti(
  container: HTMLElement,
  colors: string[],
  opts: Partial<ConfettiOptions> = {},
) {
  const count = opts.count ?? 20
  const duration = opts.duration ?? 800
  const spread = opts.spread ?? 150

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div')
    el.className = 'pixel-confetti'
    el.style.background = colors[Math.floor(Math.random() * colors.length)]
    el.style.left = \`\${50 + (Math.random() - 0.5) * 20}%\`
    el.style.top = \`\${50 + (Math.random() - 0.5) * 20}%\`

    const angle = Math.random() * Math.PI * 2
    const v = spread * (0.6 + Math.random() * 0.4)
    const vx = Math.cos(angle) * v
    const vy = Math.sin(angle) * v

    el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: \`translate(\${vx}px,\${vy}px) scale(0)\`, opacity: 0 },
    ], { duration: duration + Math.random() * 400, easing: 'cubic-bezier(0,0.5,0.5,1)' })

    container.appendChild(el)
    setTimeout(() => el.remove(), duration + 500)
  }
}
`,
    isEntry: false,
  },
  {
    id: 'file-5',
    name: 'readme.md',
    language: 'markdown',
    content: `# HeroImage

Interactive hero image component with decorative corner accents
and a confetti click effect.

## Props

| Prop          | Type   | Default                          |
|---------------|--------|----------------------------------|
| image         | string | /assets/adrienne.png             |
| size          | number | 300                              |
| cornerTop     | color  | hsl(var(--lightaccent-hsl))      |
| cornerBottom  | color  | hsl(var(--accent-hsl))           |
| overlay       | color  | gradient                         |
| droplet       | color  | radial gradient                  |

## Usage

\`\`\`tsx
import HeroImage from './index'

<HeroImage size={400} cornerTop="#ff6b6b" />
\`\`\`
`,
    isEntry: false,
  },
]

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const dismissPanelRef = useRef<(() => void) | null>(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [breakpoint, setBreakpoint] = useState<'desktop' | 'mobile'>('desktop')
  const [isBlockSelected, setIsBlockSelected] = useState(false)
  const [isPanelExiting, setIsPanelExiting] = useState(false)
  const [isAnnotationExiting, setIsAnnotationExiting] = useState(false)
  const [snappedSide, setSnappedSide] = useState<'left' | 'right' | null>(null)
  const [editorPanelWidth, setEditorPanelWidth] = useState(575)
  const [blockPositions, setBlockPositions] = useState<Record<string, { left: number; top: number }>>({})
  const [darkMode, setDarkMode] = useState(false)
  const [heroReloadKey, setHeroReloadKey] = useState(0)
  const [isSiteStylesOpen, setIsSiteStylesOpen] = useState(false)
  const [beaconOpen, setBeaconOpen] = useState(false)
  // BeaconChat state machine. Lives in App.tsx (inline, not a custom hook)
  // because every transition fires App-level callbacks (handlePromptSubmit,
  // spawnBlackConfetti, siteCanvasApiRef.current) — extracting the reducer
  // would just push that wiring through another seam without buying
  // isolation. The 4-state machine is small enough to fit beside the
  // mount; see Phase 1.4 of the plan for the transition diagram.
  const [beaconState, setBeaconState] = useState<BeaconState>({ phase: 'idle' })
  const beaconRequestIdRef = useRef(0)
  // Imperative handle the SiteCanvas registers on mount. Beacon's branch
  // callbacks call into this to find the target seam and open its chat
  // without exposing seam-discovery state up to App.tsx.
  const siteCanvasApiRef = useRef<{
    findNearestSeam: () => SeamDescriptor | null
    openSeamAndScroll: (key: string) => void
  } | null>(null)
  // Heavy ParticleSphere only inits after the first Beacon open. Once
  // mounted, BeaconChat stays mounted (just hidden via opacity + width 0)
  // so reopens never pay the worker-init cost mid-animation.
  const beaconEverOpenedRef = useRef(false)
  if (beaconOpen) beaconEverOpenedRef.current = true
  const [debugOpen, setDebugOpen] = useState(false)
  const debugFlags = useDebugFlags()
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('anthropic-api-key') || '')
  const themeState = useSiteThemes()
  // Live palette + button pack — vendor owns the source of truth.
  // useSiteThemes now exposes sectionThemes, sectionAssignments, and
  // setSectionTheme directly, so no wrapper hook is needed.
  const themePalette = themeState.userTheme.color.palette
  const themeButtons = themeState.userTheme.buttons

  // ── Active site page (Raquel ⇄ River template swap) ──
  // The active page determines (1) the ThemePack pushed into useSiteThemes
  // (palette + fonts + button styles → CSS vars, Section Themes panel, AI
  // section generation), and (2) the in-canvas brand wordmark + hero copy.
  // Selection is persisted to localStorage; default is River.
  const [activePageId, setActivePageIdState] = useState<SitePageId>(() => loadActivePageId())
  const activePage = getSitePage(activePageId)
  const pageContent = activePage.content
  // Sync ThemePack on mount + on page change. Page-change syncing happens
  // inline in handlePageChange so both setActivePageIdState and setPack
  // batch into a single render — otherwise the next render's `themePalette`
  // is one page behind `activePageId`, and any InsertedSection that
  // re-mounts in that window bakes the stale palette into its iframe via
  // `wrapSrcdoc` (only re-keyed on `html`). The post-mount palette
  // broadcast at the next render races the iframe's GSAP <script src>
  // loader; if the message lands before the IFRAME_SCHEMA_SHIM listener
  // attaches it's silently dropped, leaving the iframe with the prior
  // page's section-themes-css. Manifests as Raquel-colored cards inside
  // a River-inserted section after a page-swap round trip.
  const setPack = themeState.setPack
  useEffect(() => {
    setPack(activePage.themePack)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const handlePageChange = useCallback((id: SitePageId) => {
    saveActivePageId(id)
    setActivePageIdState(id)
    setPack(getSitePage(id).themePack)
  }, [setPack])

  // Convenience nav from the homepage Programs grid into the PDP. Writes
  // the slug BEFORE flipping activePageId so the `pdpSlug` useMemo inside
  // SiteCanvas (keyed on activePageId) reads the new value on the next
  // render. Routes through `handlePageChange` so setPack lands in the
  // same batch as setActivePageIdState — see fix -2 in SESSION_NOTES for
  // the theme-bleed bug that decoupling these two would reintroduce.
  const handleNavigateToPdp = useCallback((slug: string) => {
    saveRiverPdpSlug(slug)
    handlePageChange('river-pdp')
  }, [handlePageChange])

  // Page-specific tints for the generation scrim + skeleton shimmer.
  // Raquel uses the warm-pink defaults baked into IdeaCarousel (no
  // override). River sets a complementary cool sage so the AI generation
  // UI feels like an extension of the page palette, not a foreign element.
  useEffect(() => {
    const body = document.body
    if (activePageId === 'river') {
      body.style.setProperty('--scrim-bg',  '#EDF2EE')
      body.style.setProperty('--shimmer-a', '#DBE5DE')
      body.style.setProperty('--shimmer-b', '#ECF1ED')
    } else {
      body.style.removeProperty('--scrim-bg')
      body.style.removeProperty('--shimmer-a')
      body.style.removeProperty('--shimmer-b')
    }
  }, [activePageId])

  // Resolved per-section background colors from the live theme assignment.
  // Drives the InsertedSection wrapper background so vertical padding added
  // via the Design panel's Layout control fills with the theme's bg role
  // instead of a stale HTML-parsed value.
  const sectionThemeBgs = React.useMemo<Record<string, string>>(() => {
    const out: Record<string, string> = {}
    for (const [sid, themeId] of Object.entries(themeState.sectionAssignments)) {
      const theme = themeState.sectionThemes.find(t => t.id === themeId)
      if (theme && themePalette[theme.roles.background] != null) {
        out[sid] = themePalette[theme.roles.background]
      }
    }
    return out
  }, [themeState.sectionAssignments, themeState.sectionThemes, themePalette])
  // Pick the section-generator's site context from the active page so the
  // LLM only references assets vendored for THIS site (River → /public/river/,
  // Adrienne → /public/folio/ + /public/assets/). Recomputes whenever the
  // user flips pages via the Page Name dropdown.
  const generatorSiteContext = useMemo<SiteContext>(
    () => (activePageId === 'river' ? riverContextJson : turleyContextJson) as SiteContext,
    [activePageId],
  )
  const { ideas, isGenerating, error: ideaError, generate: generateIdeas, regenerateIdeaInPlace, dismiss: dismissIdeas, activeSeamKey, status: pipelineStatus, failedPositions, retryingPositions, retryPosition, completedPositions } = useIdeaGeneration(apiKey, generatorSiteContext, activePageId)

  // Pre-flight prompt evaluator. When the user's prompt is too vague to
  // generate from, returns up to 3 clarifying questions; we render them in
  // the divider gap (same surface that later hosts the IdeaCarousel) and
  // forward the answers into generateIdeas() once the user finishes.
  const { evaluate: evaluatePrompt } = usePromptEvaluation(apiKey)

  // Holds the in-flight clarification: which seam it belongs to, the
  // original user prompt, and the question set. Non-null between the
  // moment the evaluator returns vague and the moment the user finishes
  // (or cancels). Used both to render the questions and to gate the
  // divider's split-open state below.
  const [clarifyingState, setClarifyingState] = useState<{
    seamKey: string
    prompt: string
    questions: ClarifyingQuestion[]
  } | null>(null)

  // The seamKey that's currently in the evaluator-API window: gap split-opens
  // immediately on submit (before we know whether questions are coming).
  // Stays set for the ~0.5–1.5s eval window, then fills with questions OR
  // cedes to the IdeaCarousel.
  const [evaluatingSeamKey, setEvaluatingSeamKey] = useState<string | null>(null)
  const [previewState, setPreviewState] = useState<PreviewState | null>(null)
  // Iframe content height reported up by PreviewMode. Drives the gap div's
  // height so the previewed section sits flush against the section below
  // (no dead space) and matches the section's natural rendered height.
  const [previewMeasuredHeight, setPreviewMeasuredHeight] = useState<number>(0)
  // When true, the gap div skips its CSS height transition for the next
  // height change. Set right before a Prev/Next swap so the section below
  // snaps into place instead of animating; reset shortly after the new
  // height lands. Initial thumb-to-preview entry keeps the transition.
  const [gapSnapMode, setGapSnapMode] = useState(false)
  useEffect(() => {
    if (!gapSnapMode) return
    // Reset shortly after the swap-driven height update has had a chance to
    // settle — well over the typical iframe re-measure window so the new
    // value lands while the transition is still 'none', then restores.
    const t = window.setTimeout(() => setGapSnapMode(false), 800)
    return () => window.clearTimeout(t)
  }, [gapSnapMode])
  const [activePrompt, setActivePrompt] = useState('')
  const [keepOpenSeamKey, setKeepOpenSeamKey] = useState<string | null>(null)
  const [containerStyles, updateContainerStyles] = useContainerStyles()
  const [isTransforming, setIsTransforming] = useState(false)
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [heroSchemaValues, setHeroSchemaValues] = useState<Record<string, unknown>>({})
  const transformAbortRef = useRef<AbortController | null>(null)

  // Add Section floating menu state
  const [addSectionMenu, setAddSectionMenu] = useState<{ anchorX: number; anchorY: number; seamKey: string } | null>(null)
  const [isAddSectionMenuExiting, setIsAddSectionMenuExiting] = useState(false)
  const plusIconRef = useRef<SVGElement | null>(null)
  const plusBtnRef = useRef<HTMLElement | null>(null)
  const grayFillRef = useRef<HTMLElement | null>(null)

  const handleAddSectionMenuClose = useCallback(() => {
    setIsAddSectionMenuExiting(true)
    if (plusIconRef.current) {
      plusIconRef.current.style.transform = 'rotate(0deg)'
    }
    // Clear active state
    document.querySelectorAll('[data-menu-open]').forEach(el => el.removeAttribute('data-menu-open'))
    setTimeout(() => {
      setAddSectionMenu(null)
      setIsAddSectionMenuExiting(false)
    }, 120)
  }, [])

  const handleAddSectionClick = useCallback((e: React.MouseEvent, seamKey: string) => {
    // Check if click is from the chat input's plus button (inside .chat-glow-wrap)
    const isFromChatInput = (e.target as HTMLElement).closest('.chat-glow-wrap')
    if (isFromChatInput) {
      // Open "Add to Prompt" dropdown
      if (addSectionMenu && addSectionMenu.seamKey === seamKey) {
        handleAddSectionMenuClose()
        return
      }
      const btn = (e.target as HTMLElement).closest('button') ?? (e.target as HTMLElement)
      const btnRect = btn.getBoundingClientRect()
      setAddSectionMenu({ anchorX: btnRect.left + btnRect.width / 2, anchorY: btnRect.top, seamKey })
      // Mark the divider wrapper so CSS can style the active button
      const wrapper = btn.closest('[data-divider]')
      if (wrapper) (wrapper as HTMLElement).setAttribute('data-menu-open', 'true')
    } else {
      // "ADD SECTION" button — confetti + dismiss editor
      spawnBlackConfetti(e)
      dismissPanelRef.current?.()
    }
  }, [addSectionMenu, handleAddSectionMenuClose])

  // Per-section state: each generated section owns its own code, schema values, and ref.
  // `providedSchema` holds the authoritative schema emitted by the schema-first
  // pipeline alongside `html` — when present, the editor skips the legacy transform
  // call and consumes it directly via `inferBindings`.
  const [insertedSections, setInsertedSections] = useState<Array<{
    id: string
    html: string
    /** FK to the seam this section was inserted at. Composite key
     *  (`${pageId}::${aboveId}::${belowId}`) stays stable across DOM-order
     *  shifts caused by subsequent insertions — see GENERATE_SECTION_DIVIDER.md
     *  G16. Replaced the prior `dividerIndex: number` schema in 1.0.a. */
    dividerKey: string
    code: string
    schemaValues: Record<string, unknown>
    title: string
    providedSchema?: TabbedComponentSchema
  }>>([])
  const sectionRefs = useRef<Map<string, HTMLDivElement | null>>(new Map())

  // Variants snapshot — captured at commit time, keyed by the inserted
  // section's id. The Add to Page handler clears the live `ideas[]` array
  // (via `dismiss()` in useIdeaGeneration), which used to make Prev/Next
  // dead on the Ask Follow Up re-entry path. Storing the snapshot here lets
  // the carousel hydrate from it when re-entering Preview Mode for a
  // committed section. Includes the position of the committed idea so we
  // can start the carousel on the variant the user already added.
  const [archivedVariantsBySection, setArchivedVariantsBySection] = useState<
    Map<string, { variants: import('./hooks/useIdeaGeneration').IdeaItem[]; committedPosition: number }>
  >(new Map())

  const archiveVariants = useCallback(
    (sectionId: string, ideas: import('./hooks/useIdeaGeneration').IdeaItem[], committedPosition: number) => {
      // Snapshot only resolved variants — skip in-flight partials and any
      // entries without rendered HTML (failed slots, empty placeholders).
      const variants = ideas.filter(i => !!i.htmlContent && i._partial !== true && i.position !== undefined)
      if (variants.length === 0) return
      setArchivedVariantsBySection(prev => {
        const next = new Map(prev)
        next.set(sectionId, { variants, committedPosition })
        return next
      })
    },
    [],
  )

  // Active section's data
  const activeSection = insertedSections.find(s => s.id === activeSectionId) ?? null
  const activeSectionCode = activeSection?.code || activeSection?.html || ''
  // Schema resolution prefers the schema-first pipeline output (stored as
  // `providedSchema` on the section) over the legacy parser path. We still
  // call `useSchemaParser` unconditionally to satisfy rules-of-hooks; its
  // result is only consumed when no provided schema exists. `inferBindings`
  // runs on whichever schema wins to enrich DOM binding metadata.
  const parsedSectionSchema = useSchemaParser(activeSectionCode)
  const activeSectionSchemaRaw = activeSection?.providedSchema ?? parsedSectionSchema
  const activeSectionSchema = useMemo(
    () => activeSectionSchemaRaw ? inferBindings(activeSectionSchemaRaw) : null,
    [activeSectionSchemaRaw]
  )

  // Post-transform fixup: ensure all schema cssProperty fields have var() references in the HTML
  // Runs once when schema is first parsed for a section — patches the section's HTML in place
  // Post-transform fixup: ensure CSS schema fields have var() references in the HTML.
  // Uses CSS-context-aware replacement — only touches <style> blocks and style="" attributes,
  // never <script> blocks or text content.
  const fixupAppliedRef = useRef<string | null>(null)

  // Per-section active-tab memory with 60s expiry from close-time. Survives
  // editor close/reopen so users don't lose their place when they briefly
  // dismiss. Keyed by sectionId for sections, 'hero' for the hero block.
  const sectionTabMemory = useRef<Map<string, { tab: 'content' | 'design'; closedAt: number }>>(new Map())
  const TAB_MEMORY_EXPIRY_MS = 60_000

  useEffect(() => {
    if (!activeSectionSchema || !activeSection || fixupAppliedRef.current === activeSection.id) return
    const fixed = ensureCssVarBindings(activeSection.html, activeSectionSchema)
    if (fixed !== activeSection.html) {
      console.log('[fixup] Patched CSS contexts with var() references for', activeSection.id)
      setInsertedSections(prev => prev.map(s => s.id === activeSection.id ? { ...s, html: fixed } : s))
    }
    fixupAppliedRef.current = activeSection.id

    // Initialize list field defaults if schemaValues is empty. Per-item
    // values are extracted directly from the stored HTML — which is
    // canonical (absolute image URLs) thanks to canonicalizeImageUrls in
    // handleInsertSection, so the extracted values match what the live
    // iframe DOM has. No race, no poll, no asymmetry.
    //
    // FUTURE — Option B refactor: split `schemaValues` into `userEdits` +
    // on-demand live-DOM reads. Today we pre-populate schemaValues here
    // and the schema-apply effect re-writes every entry on every render,
    // which couples display state to DOM state. A cleaner architecture
    // would be: schemaValues only holds user edits (starts empty);
    // ContentPanel reads current-value displays directly from the iframe
    // DOM when rendering each field; schema-apply only iterates the
    // user-edited keys so it can never clobber pristine content. Worth
    // doing if we add undo/redo, multi-section editing, or mid-session
    // schema regeneration. Today's canonicalization pass makes the
    // pre-populate approach correct-by-construction; Option B becomes
    // pure cleanup, not a bug fix.
    if (Object.keys(activeSection.schemaValues).length === 0) {
      const defaults = expandListDefaults(activeSectionSchema, fixed)
      if (Object.keys(defaults).length > 0) {
        setInsertedSections(prev => prev.map(s =>
          s.id === activeSection.id
            ? { ...s, schemaValues: { ...s.schemaValues, ...defaults } }
            : s
        ))
      }
    }
  }, [activeSectionSchema, activeSection])
  const activeSectionSchemaValues = activeSection?.schemaValues ?? {}

  const updateSectionCode = useCallback((sectionId: string, code: string) => {
    setInsertedSections(prev => prev.map(s => s.id === sectionId ? { ...s, code } : s))
  }, [])

  const updateSectionSchemaValues = useCallback((sectionId: string, key: string, value: unknown) => {
    setInsertedSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, schemaValues: { ...s.schemaValues, [key]: value } } : s
    ))
  }, [])

  // ── Section theme assignment on insert ──
  // Honor any `data-section-theme` the LLM generated; otherwise round-robin
  // assign a default. Also stamp the attribute on the HTML so the iframe CSS
  // scopes kick in immediately.
  const setSectionTheme = themeState.setSectionTheme
  const handleInsertSection = useCallback((
    sid: string,
    rawHtml: string,
    title: string,
    dividerKey: string,
    providedSchema?: TabbedComponentSchema,
  ) => {
    // Canonicalize image URLs at ingest so stored HTML and iframe-rendered
    // HTML share the same absolute form. This is the single source of
    // truth: anything that reads `section.html` later (extractors, schema
    // apply, legacy srcdoc rebuilds) sees the exact same URL strings that
    // the live iframe DOM has, eliminating a whole class of "stale
    // schemaValues clobber live DOM" bugs.
    const canonical = canonicalizeImageUrls(rawHtml)
    // Strip any inline background:* declarations the LLM may have put on the
    // root <section>. Contract at prompts/technical-contract.md forbids it,
    // but LLM output drifts — this bouncer catches drift with a visible
    // console warning so we can tighten the prompt when patterns emerge.
    // See project_iframe_pipeline_decisions.md for scope + reasoning.
    const sanitized = sanitizeSectionBackground(canonical, sid)
    const parsed = parseSectionTheme(sanitized)
    setInsertedSections(prev => {
      const themeId: SectionThemeId = parsed ?? assignDefaultTheme(prev.length)
      const html = ensureSectionThemeAttr(sanitized, themeId)
      // Sync the vendor's assignments map — fire after the state update
      // batches so we don't tear the render
      queueMicrotask(() => setSectionTheme(sid, themeId))
      return [
        ...prev,
        { id: sid, html, dividerKey, code: '', schemaValues: {}, title, providedSchema },
      ]
    })
  }, [setSectionTheme])

  // ── Per-section theme swap ──
  // Push a `section-theme-change` message to the section's iframe so the
  // swap is live. Also update `data-section-theme` in the stored HTML so
  // subsequent srcdoc rebuilds retain the assignment.
  const handleSectionThemeChange = useCallback((sectionId: string, themeId: SectionThemeId) => {
    // Theme swap is DOM-mutation only. We deliberately do NOT update the html
    // string here — that would change the InsertedSection's `html` prop,
    // recompute its srcDoc useMemo, and reload the iframe (which the user
    // experiences as a flash + lost scroll position + lost imperative state).
    //
    // The iframe's CSS already contains all 10 [data-section-theme="..."]
    // scope rules from emitSectionThemeCSS, so just flipping the attribute
    // on the section element is enough to recolor everything inside.
    //
    // Also persist the change to insertedSections.html so that any subsequent
    // srcdoc rebuild (schema legacy fallback, etc.) preserves the theme.
    setSectionTheme(sectionId, themeId)

    const el = sectionRefs.current.get(sectionId)
    const iframe = el?.querySelector('iframe') as HTMLIFrameElement | null
    const doc = iframe?.contentDocument

    console.log('[theme-swap]', {
      sectionId,
      themeId,
      hasWrapperEl: !!el,
      hasIframe: !!iframe,
      hasDoc: !!doc,
    })

    if (doc) {
      // Find every element carrying the attribute — the outer section AND any
      // nested descendants the LLM may have tagged. We flip them all so the
      // scoped CSS rules cascade consistently.
      const themed = doc.querySelectorAll('[data-section-theme]')
      console.log('[theme-swap] [data-section-theme] matches:', themed.length)
      themed.forEach(el => el.setAttribute('data-section-theme', themeId))

      // Fallback: no [data-section-theme] element found — stamp the first
      // <section> so the iframe picks up the scoped CSS.
      if (themed.length === 0) {
        const section = doc.querySelector('section')
        console.log('[theme-swap] fallback <section>:', !!section)
        if (section) section.setAttribute('data-section-theme', themeId)
      }
    }

    // postMessage fallback (iframe shim also handles it)
    iframe?.contentWindow?.postMessage({ type: 'section-theme-change', sectionId, themeId }, '*')

    // NOTE: we deliberately do NOT write the new theme into `s.html` here.
    // Doing so changes the InsertedSection's `html` prop, which recomputes
    // the srcDoc useMemo, which sets iframe.srcdoc, which destroys and
    // reloads the iframe — the visible "flash" on every theme swap.
    //
    // The live DOM mutation above already handled the visual change. For
    // the rare cases where the iframe rebuilds for some OTHER reason (fixup
    // pass, schema-apply legacy fallback), `InsertedSection` has a dedicated
    // theme-reconciler effect that reads the current theme from the
    // `sectionThemeId` prop (wired to foundation state) and stamps the
    // attribute on every iframe reload via loadCounter.
    //
    // Three sources of truth collapsed into one (foundation state) plus two
    // reconciled projections (live DOM + rebuild-time stamping). `s.html`'s
    // theme attribute is now stale and irrelevant between rebuilds.
  }, [setSectionTheme])

  // ── Live palette broadcast ──
  // On any palette change, push a fresh <style id="section-themes-css"> block
  // into every mounted section iframe without rebuilding its srcdoc.
  useEffect(() => {
    const css = emitTunedSectionThemeCSS(themePalette)
    sectionRefs.current.forEach(el => {
      const iframe = el?.querySelector('iframe') as HTMLIFrameElement | null
      const doc = iframe?.contentDocument
      if (doc) {
        const style = doc.getElementById('section-themes-css')
        if (style) {
          style.textContent = css
        }
      }
      iframe?.contentWindow?.postMessage({ type: 'theme-css-update', css }, '*')
    })
  }, [themePalette])

  // ── Live button pack broadcast ──
  // On any ButtonPack change (user swaps a button style in Site Styles),
  // push a fresh <style id="button-pack-css"> block into every mounted
  // section iframe. Mirrors the palette broadcast above — direct DOM
  // replacement first, postMessage fallback second.
  useEffect(() => {
    const css = emitButtonPackCSS(themeButtons)
    sectionRefs.current.forEach(el => {
      const iframe = el?.querySelector('iframe') as HTMLIFrameElement | null
      const doc = iframe?.contentDocument
      if (doc) {
        const style = doc.getElementById('button-pack-css')
        if (style) {
          style.textContent = css
        }
      }
      iframe?.contentWindow?.postMessage({ type: 'button-pack-css-update', css }, '*')
    })
  }, [themeButtons])

  const handlePromptSubmit = useCallback(async (prompt: string, seamKey: string) => {
    setActivePrompt(prompt)
    setKeepOpenSeamKey(null)
    dismissPanelRef.current?.()

    // Wipe-out semantics: a follow-up submit from the "Craft something
    // else" pill replaces whatever pipeline state is currently in this
    // gap — half-answered clarifying questions, in-flight generation,
    // completed thumbnails. Clearing both pieces here makes isGenAt(seamKey)
    // return false, the gap closes (350 → 0), and the GSD orb collapses
    // back to seam thinking-pose before re-running the eval below. The
    // GSD's handleSubmit already imperatively sets chatState to
    // 'collapsing' so the pill chrome shrinks in parallel.
    setClarifyingState(null)
    dismissIdeas(seamKey)

    // The gap will re-open once we know what to show — either when
    // setClarifyingState fires below (questions) or when generateIdeas
    // flips isGenerating to true (thumbnails). During the eval window
    // itself, isGenAt is false so the gap stays closed and the orb
    // covers the latency in thinking pose at the seam.
    setEvaluatingSeamKey(seamKey)

    const result = await evaluatePrompt(prompt)

    // Evaluator may have been cancelled by a follow-up submit. If the
    // active seam has moved on, drop this result.
    if (!result || (result.needsClarification && !result.questions?.length)) {
      setEvaluatingSeamKey(null)
      generateIdeas(prompt, seamKey)
      return
    }

    if (result.needsClarification && result.questions && result.questions.length > 0) {
      setClarifyingState({ seamKey, prompt, questions: result.questions })
      // Keep evaluatingSeamKey set — the gap stays open in clarifying mode.
    } else {
      setEvaluatingSeamKey(null)
      generateIdeas(prompt, seamKey)
    }
  }, [generateIdeas, evaluatePrompt, dismissIdeas])

  const handleClarifyingComplete = useCallback((answers: ClarifyingAnswer[]) => {
    const pending = clarifyingState
    if (!pending) return
    setClarifyingState(null)
    setEvaluatingSeamKey(null)
    generateIdeas(pending.prompt, pending.seamKey, answers)
  }, [clarifyingState, generateIdeas])

  const handleClarifyingCancel = useCallback(() => {
    setClarifyingState(null)
    setEvaluatingSeamKey(null)
    setActivePrompt('')
  }, [])

  // ── Beacon state-machine transitions ────────────────────────────────────
  // submit: idle → awaiting-response, then asynchronously → showing-chips
  // once evaluateBeaconResponse resolves. We gate the async resolution on
  // `beaconRequestIdRef` so a New Chat / Close mid-flight discards the
  // stale response instead of jumping the user back into showing-chips.
  const handleBeaconSubmit = useCallback((prompt: string) => {
    const requestId = ++beaconRequestIdRef.current
    setBeaconState({ phase: 'awaiting-response', userPrompt: prompt })
    // Tiny artificial delay so the typing indicator reads as a real
    // round-trip; the actual lookup is synchronous. Phase 1.5's real
    // demoOverrides may replace this with a streamed response.
    window.setTimeout(() => {
      if (beaconRequestIdRef.current !== requestId) return
      const { responseText } = evaluateBeaconResponse(prompt, activePageId)
      setBeaconState({ phase: 'showing-chips', userPrompt: prompt, responseText })
    }, 600)
  }, [activePageId])

  const handleBeaconClose = useCallback(() => {
    beaconRequestIdRef.current++
    setBeaconOpen(false)
    setBeaconState({ phase: 'idle' })
  }, [])

  const handleBeaconNewChat = useCallback(() => {
    beaconRequestIdRef.current++
    setBeaconState({ phase: 'idle' })
  }, [])

  const handleBeaconBranchFluidEngine = useCallback((_prompt: string) => {
    setBeaconState({ phase: 'branching', chosen: 'fluid-engine' })
    setBeaconOpen(false)
    // Fire confetti from the right-edge center as a stand-in for the
    // entry point (Beacon panel is closing as we fire); good enough for
    // the prototype demo. Reset to idle after a frame so re-opening lands
    // on the empty-state hero.
    spawnBlackConfetti({
      clientX: window.innerWidth - 50,
      clientY: window.innerHeight / 2,
    } as React.MouseEvent)
    window.setTimeout(() => setBeaconState({ phase: 'idle' }), 300)
  }, [])

  const handleBeaconBranchCustomCode = useCallback((prompt: string) => {
    setBeaconState({ phase: 'branching', chosen: 'custom-code' })
    setBeaconOpen(false)
    const api = siteCanvasApiRef.current
    if (!api) {
      setBeaconState({ phase: 'idle' })
      return
    }
    const target = api.findNearestSeam()
    if (!target) {
      setBeaconState({ phase: 'idle' })
      return
    }
    api.openSeamAndScroll(target.key)
    // Defer the submit one frame so the scroll + seam-open settle before
    // generateIdeas kicks the iframe pipeline into the visible viewport.
    requestAnimationFrame(() => {
      handlePromptSubmit(prompt, target.key)
      setBeaconState({ phase: 'idle' })
    })
  }, [handlePromptSubmit])

  const handleApiKeySave = useCallback((key: string) => {
    setApiKey(key)
    localStorage.setItem('anthropic-api-key', key)
  }, [])
  const containerRef = useRef<HTMLDivElement>(null)
  const blockRef = useRef<HTMLDivElement>(null)
  const focusedCanvas = snappedSide !== null && !activeSectionId

  const {
    files,
    activeFile,
    activeFileId,
    setActiveFileId,
    updateFileContent,
    addFile,
  } = useFileManager(initialFiles)

  const componentName = 'maskMorph'
  const fileName = activeFile?.name ?? 'index.tsx'
  const parsedSchema = useSchemaParser(activeFile?.content ?? '')

  const [showGrid, setShowGrid] = useState<'off' | 'columns' | 'fluid'>('off')
  const [isCarouselExiting, setIsCarouselExiting] = useState(false)

  // ⌘⇧D / Ctrl+Shift+D — toggle the in-app DebugPanel. Reserved
  // global so individual feature flags (CreditWallet etc.) can be
  // surfaced behind one consistent trigger.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault()
        setDebugOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'G' && e.shiftKey) {
        setShowGrid(prev => prev === 'off' ? 'columns' : prev === 'columns' ? 'fluid' : 'off')
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault()
        setBlockPositions({})
      }
      if (e.key === 'Escape') {
        if (keepOpenSeamKey !== null) {
          setKeepOpenSeamKey(null)
        } else if (isPanelOpen) {
          dismissPanelRef.current?.()
        } else if (activeSeamKey !== null && !isCarouselExiting) {
          // ESC during generation. Unified path: every seam routes
          // through the carousel-exit animation. SkeletonCards honor
          // the `exiting` prop with a staggered scale-down + fade so
          // the no-ideas case is just as visible as the with-ideas
          // case — same beautiful staggered exit either way.
          setIsCarouselExiting(true)
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [activeSeamKey, isPanelOpen, keepOpenSeamKey, isCarouselExiting])

  const handleCodeChange = useCallback((val: string) => {
    updateFileContent(activeFileId, val)
  }, [activeFileId, updateFileContent])

  const handleOpenIDE = useCallback(() => {
    setIsAnnotationExiting(true)
    setTimeout(() => {
      setIsPanelOpen(true)
      setIsAnnotationExiting(false)
    }, 120)
  }, [])

  const handleIdeaTransform = useCallback((_htmlContent: string, _title: string, sectionId: string) => {
    // Schema extraction is now lazy — only runs when user switches to Content/Design view.
    // This callback just sets the active section for the code editor.
    setActiveSectionId(sectionId)
  }, [])

  // Lazy schema extraction — fires when user switches to Content/Design view
  const handleRequestSchema = useCallback(() => {
    const section = insertedSections.find(s => s.id === activeSectionId)
    console.log('[schema] Request schema for', activeSectionId, 'hasCode:', !!section?.code, 'hasProvided:', !!section?.providedSchema, 'hasSection:', !!section)
    // Schema-first pipeline: if the idea generation produced an authoritative
    // schema, skip the legacy transform call entirely. The schema is already
    // available via `activeSection.providedSchema`.
    if (!section || section.providedSchema || section.code || !apiKey) return

    if (transformAbortRef.current) transformAbortRef.current.abort()
    const abort = new AbortController()
    transformAbortRef.current = abort

    setIsTransforming(true)

    transformIdeaToComponent(section.html, section.title, apiKey, abort.signal)
      .then(componentCode => {
        if (abort.signal.aborted) return
        console.log('[schema] Transform complete for', section.id, '- code length:', componentCode.length)
        updateSectionCode(section.id, componentCode)
      })
      .catch((err) => {
        if (abort.signal.aborted) return
        const msg = err instanceof Error ? err.message : String(err)
        console.error('[schema] Transform failed for', section.id, ':', msg)
      })
      .finally(() => {
        if (!abort.signal.aborted) setIsTransforming(false)
      })
  }, [insertedSections, activeSectionId, apiKey, updateSectionCode])

  const handleSectionSelect = useCallback((sectionId: string) => {
    // If editing a different section or the hero, close first then reopen for new target
    if (isPanelOpen && activeSectionId !== sectionId) {
      setIsPanelExiting(true)
      setTimeout(() => {
        setIsPanelExiting(false)
        setActiveSectionId(sectionId)
        setIsPanelOpen(true)
      }, 180)
    } else {
      setActiveSectionId(sectionId)
      if (!isPanelOpen) handleOpenIDE()
    }
  }, [isPanelOpen, activeSectionId, handleOpenIDE])

  // Remove a committed inserted section. Functional path: drops the
  // section from state. If it was active, also clears the active id —
  // panel auto-closes on its own if no longer pointing at a real
  // section.
  const handleSectionRemove = useCallback((sectionId: string) => {
    setInsertedSections(prev => prev.filter(s => s.id !== sectionId))
    setArchivedVariantsBySection(prev => {
      if (!prev.has(sectionId)) return prev
      const next = new Map(prev)
      next.delete(sectionId)
      return next
    })
    if (activeSectionId === sectionId) {
      setActiveSectionId(null)
    }
  }, [activeSectionId])

  // Re-enter Section Preview Mode for a committed inserted section.
  // Wraps the section's content in a synthetic IdeaItem that PreviewMode
  // reads via previewState.injectedIdea, and rehydrates the original
  // variants from `archivedVariantsBySection` so Prev/Next still cycles
  // even after Add to Page has cleared the live `ideas[]` array.
  const handleSectionAskFollowUp = useCallback((sectionId: string) => {
    const section = insertedSections.find(s => s.id === sectionId)
    if (!section) return

    // Snapshot the live iframe DOM so user-applied schema overrides
    // (list-item count expansion, copy edits, attribute/class swaps,
    // cssVar settings) and the current section theme attribute carry
    // into Preview Mode. Without this, the preview re-renders pristine
    // `section.html` and the user perceives their edits as vanishing.
    //
    // The schema-apply effect mutates the live DOM but intentionally
    // does NOT update `section.html` (to avoid srcdoc rebuild flashes);
    // `handleSectionThemeChange` is the same — it flips
    // `data-section-theme` on the live element but doesn't write it
    // back to `section.html`. So the iframe DOM is the source of truth
    // for what the user currently sees.
    //
    // body.innerHTML covers DOM mutations (textContent / attributes /
    // classes / [data-list-item] count / data-section-theme). The
    // `documentElement` inline style captures cssVar bindings that the
    // schema-apply effect sets via `documentElement.style.setProperty`.
    // We re-emit those vars as a `:root` style block so the new iframe
    // resolves the same var() references the user was seeing.
    let snapshotHtml = section.html
    const wrapperEl = sectionRefs.current.get(sectionId)
    const iframe = wrapperEl?.querySelector('iframe') as HTMLIFrameElement | null
    const doc = iframe?.contentDocument
    if (doc?.body && doc.documentElement) {
      const bodyHtml = doc.body.innerHTML
      if (bodyHtml) {
        const rootInlineStyle = doc.documentElement.getAttribute('style') ?? ''
        const varBlock = rootInlineStyle
          ? `<style data-schema-vars>:root{${rootInlineStyle}}</style>`
          : ''
        snapshotHtml = varBlock + bodyHtml
      }
    }

    const archive = archivedVariantsBySection.get(sectionId)
    // Start position: the slot the user originally committed to. Falls back
    // to 0 if there's no archived snapshot (defensive — should always exist
    // for sections inserted via the generative flow).
    const startPosition = archive?.committedPosition ?? 0
    const idea = {
      id: section.id,
      title: section.title,
      htmlContent: snapshotHtml,
      schema: section.providedSchema,
      position: startPosition,
    }
    // `previewIdeaForActive` resolves through `activeVariantsForCarousel`
    // FIRST and only falls back to `injectedIdea` when no variant matches
    // the current position. The archived variant at committedPosition
    // would otherwise shadow the snapshot — splice the snapshot HTML +
    // current schema into that slot so the initial preview render shows
    // the user's customized version. Other positions stay pristine so
    // Prev/Next still cycles through the original variant set.
    const variantsForPreview = archive?.variants?.map(v =>
      v.position === startPosition
        ? { ...v, htmlContent: snapshotHtml, schema: section.providedSchema }
        : v
    )
    // section.dividerKey encodes the PRE-insertion seam (pageId::aboveId::belowId);
    // after the section became its own topology node, that seam was split into
    // upper (pageId::aboveId::sectionId) and lower (pageId::sectionId::belowId)
    // and the original key no longer matches any live seam. Anchor the preview
    // at the live upper-flanking seam so the iframe actually renders in the
    // section's current visual slot. (Without this, preview seamKey matches
    // no mounted seam → no iframe renders → the user perceives the section as
    // having vanished, because renderInsertedSectionInline still hides it via
    // the injectedIdea.id === s.id check.)
    const parts = section.dividerKey.split('::')
    const pageIdFromKey = parts[0]
    const aboveIdFromKey = parts[1] === '__top__' ? null : parts[1]
    const liveSeamKey = buildSeamKey(pageIdFromKey, aboveIdFromKey, section.id)
    setPreviewState({
      seamKey: liveSeamKey,
      position: startPosition,
      annotations: [],
      cardRect: null,
      pillStartRect: null,
      exiting: false,
      injectedIdea: idea,
      injectedVariants: variantsForPreview,
    })
  }, [insertedSections, archivedVariantsBySection])

  const handleSectionVisibility = useCallback((sectionId: string, isVisible: boolean) => {
    if (!isVisible && sectionId === activeSectionId && isPanelOpen) {
      setIsPanelExiting(true)
      setTimeout(() => {
        setIsPanelOpen(false)
        setIsPanelExiting(false)
        setSnappedSide(null)
        setActiveSectionId(null)
      }, 180)
    }
  }, [activeSectionId, isPanelOpen])

  // Capture tab changes from IDEPanel. Stores the current tab + timestamp in
  // sectionTabMemory so a close/reopen within 60s restores the tab.
  const handleTabChange = useCallback((tab: 'content' | 'design') => {
    const key = activeSectionId ?? 'hero'
    sectionTabMemory.current.set(key, { tab, closedAt: Date.now() })
  }, [activeSectionId])

  const handleDismissPanel = useCallback(() => {
    if (!isPanelOpen) return
    // Refresh the memory entry's closedAt so the 60s window starts from the
    // close moment, not the last tab switch. The tab itself was already
    // recorded via handleTabChange.
    const key = activeSectionId ?? 'hero'
    const existing = sectionTabMemory.current.get(key)
    if (existing) {
      sectionTabMemory.current.set(key, { ...existing, closedAt: Date.now() })
    }
    setIsBlockSelected(false)
    setIsPanelExiting(true)
    setTimeout(() => {
      setIsPanelOpen(false)
      setIsPanelExiting(false)
      setSnappedSide(null)
      setDarkMode(false)
      setActiveSectionId(null)
    }, 180)
  }, [isPanelOpen, activeSectionId])
  dismissPanelRef.current = handleDismissPanel

  // Dismiss editor when its block/section scrolls below 10% visibility
  useEffect(() => {
    if (!isPanelOpen || !blockRef.current || activeSectionId) return
    const el = blockRef.current
    const observer = new IntersectionObserver(
      ([entry]) => { if (!entry.isIntersecting) handleDismissPanel() },
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [isPanelOpen, activeSectionId, handleDismissPanel])

  const handlePanelStateChange = useCallback((state: 'floating' | 'snapped-left' | 'snapped-right') => {
    setSnappedSide(state === 'snapped-left' ? 'left' : state === 'snapped-right' ? 'right' : null)
  }, [])

  const handleBlockPicked = useCallback((_sectionId: string, blockName: string) => {
    if (blockName === 'Code') {
      if (isPanelOpen && activeSectionId) {
        // Switching from section editor to hero editor
        setIsPanelExiting(true)
        setTimeout(() => {
          setIsPanelExiting(false)
          setIsBlockSelected(true)
          setActiveSectionId(null)
          setIsPanelOpen(true)
        }, 180)
      } else {
        setIsBlockSelected(true)
        setActiveSectionId(null)
        handleOpenIDE()
      }
    }
  }, [isPanelOpen, activeSectionId, handleOpenIDE])

  const GROUT = 16
  const stylesTransition = 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
  // Either Site Styles or Beacon being open triggers the inset chrome
  // (background swap, grout padding, drop-shadow, rounded canvas corners).
  // Site Styles and Beacon are mutually exclusive — opening one closes
  // the other — so they share this single chrome state without contention.
  const isInsetChromeOpen = isSiteStylesOpen || beaconOpen

  return (
    <SitePageContext.Provider value={activePage}>
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'row',
      overflow: 'hidden',
      background: isInsetChromeOpen ? 'var(--rosetta-bg-inset)' : 'var(--rosetta-bg-default)',
    }}>
      {/* ── Grout wrapper — toolbar + canvas inset together when Styles or Beacon is open ── */}
      <div style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        padding: isInsetChromeOpen ? `${GROUT}px 0 ${GROUT}px ${GROUT}px` : 0,
        transition: stylesTransition,
        filter: isInsetChromeOpen
          ? 'drop-shadow(0px 16px 64px rgba(0, 0, 0, 0.12)) drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.08))'
          : 'none',
        zIndex: 1,
        position: 'relative',
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden',
          borderRadius: isInsetChromeOpen ? 6 : 0,
          transition: stylesTransition,
        }}>
          <div style={{ position: 'relative' }}>
            <SiteToolbarV2
              onSave={(e: React.MouseEvent) => spawnBlackConfetti(e)}
              onExit={() => { setIsPanelOpen(false); setDarkMode(false) }}
              onUndo={() => setBlockPositions({})}
              activeBreakpoint={breakpoint}
              onBreakpointChange={setBreakpoint}
              onRun={(e: React.MouseEvent) => spawnBlackConfetti(e)}
              onStyles={() => setIsSiteStylesOpen(prev => {
                const next = !prev
                // Mutual exclusivity with Beacon — opening Styles closes Beacon
                // so the inset chrome only ever hosts one panel at a time.
                if (next && beaconOpen) handleBeaconClose()
                return next
              })}
              isSiteStylesOpen={isSiteStylesOpen}
              apiKey={apiKey}
              onApiKeySave={handleApiKeySave}
              componentName={focusedCanvas ? componentName : undefined}
              onBeacon={() => {
                // Mutual exclusivity with Site Styles — opening Beacon closes
                // Styles so the inset chrome only ever hosts one panel at a time.
                if (isSiteStylesOpen) setIsSiteStylesOpen(false)
                setBeaconOpen(true)
              }}
              isBeaconOpen={beaconOpen}
              activePageId={activePageId}
            />
            {/* Overlays the SiteToolbar's hardcoded page-name button. Hidden
                when a component is focused (docked mode) — the toolbar swaps
                to the component name overlay there. */}
            {!focusedCanvas && (
              <PageNameDropdown
                activePageId={activePageId}
                options={SITE_PAGES.map((p) => ({
                  id: p.id,
                  name: p.content.pageName,
                  subtitle: p.content.pageSubtitle,
                }))}
                onChange={handlePageChange}
              />
            )}
          </div>
          {(debugFlags.creditWallet || activePageId === 'raquel') && (
            <CreditModule onBlackConfetti={spawnBlackConfetti} />
          )}
          <DebugPanel open={debugOpen} onClose={() => setDebugOpen(false)} />

          <div ref={containerRef} style={{ flex: 1, position: 'relative', overflow: 'hidden', pointerEvents: isInsetChromeOpen ? 'none' : undefined }}>
            <SiteCanvas
          isSelected={isBlockSelected}
          isAnnotationExiting={isAnnotationExiting}
          isPanelOpen={isPanelOpen}
          onSelectBlock={() => setIsBlockSelected(true)}
          onDeselectBlock={() => { setIsBlockSelected(false); setKeepOpenSeamKey(null); if (isPanelOpen) handleDismissPanel() }}
          onOpenIDE={handleOpenIDE}
          showGrid={showGrid}
          blockRef={blockRef}
          focusedCanvas={focusedCanvas}
          snappedSide={snappedSide}
          editorPanelWidth={editorPanelWidth}
          onBlockPicked={handleBlockPicked}
          heroReloadKey={heroReloadKey}
          blockPositions={blockPositions}
          setBlockPos={(id: string, l: number, t: number) => setBlockPositions(prev => ({ ...prev, [id]: { left: l, top: t } }))}
          ideas={ideas}
          isGenerating={isGenerating}
          ideaError={ideaError}
          activeSeamKey={activeSeamKey}
          pipelineStatus={pipelineStatus}
          onPromptSubmit={handlePromptSubmit}
          evaluatingSeamKey={evaluatingSeamKey}
          clarifyingState={clarifyingState}
          onClarifyingComplete={handleClarifyingComplete}
          onClarifyingCancel={handleClarifyingCancel}
          onDismissIdeas={dismissIdeas}
          onIdeaTransform={handleIdeaTransform}
          previewState={previewState}
          setPreviewState={setPreviewState}
          regenerateIdeaInPlace={regenerateIdeaInPlace}
          failedPositions={failedPositions}
          retryingPositions={retryingPositions}
          retryPosition={retryPosition}
          completedPositions={completedPositions}
          previewMeasuredHeight={previewMeasuredHeight}
          setPreviewMeasuredHeight={setPreviewMeasuredHeight}
          gapSnapMode={gapSnapMode}
          setGapSnapMode={setGapSnapMode}
          insertedSections={insertedSections}
          setInsertedSections={setInsertedSections}
          onInsertSection={handleInsertSection}
          palette={themePalette}
          buttonPack={themeButtons}
          sectionThemeBgs={sectionThemeBgs}
          sectionThemeIds={themeState.sectionAssignments}
          activeSectionId={activeSectionId}
          activeSectionSchema={activeSectionSchema}
          activeSectionSchemaValues={activeSectionSchemaValues}
          containerStyles={containerStyles}
          sectionRefs={sectionRefs}
          onSectionVisibility={handleSectionVisibility}
          onSectionSelect={handleSectionSelect}
          onSectionAskFollowUp={handleSectionAskFollowUp}
          onSectionRemove={handleSectionRemove}
          onArchiveVariants={archiveVariants}
          isCarouselExiting={isCarouselExiting}
          onCarouselExitComplete={() => { dismissIdeas(activeSeamKey!); setIsCarouselExiting(false) }}
          activePrompt={activePrompt}
          keepOpenSeamKey={keepOpenSeamKey}
          onChipFollowUp={(seamKey: string) => {
            const prevPrompt = activePrompt
            setKeepOpenSeamKey(seamKey)
            setActivePrompt('')
            // Defer dismiss so keepOpenSeamKey renders the placeholder first
            setTimeout(() => {
              dismissIdeas(seamKey)
            }, 50)
            // Inject previous prompt into textarea after divider re-renders
            setTimeout(() => {
              const textarea = document.querySelector('textarea[placeholder="Make it real"]') as HTMLTextAreaElement | null
              if (textarea) {
                // React-compatible value setter
                const nativeSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
                if (nativeSetter) {
                  nativeSetter.call(textarea, prevPrompt)
                  textarea.dispatchEvent(new Event('input', { bubbles: true }))
                }
                textarea.focus()
                textarea.select()
              }
            }, 100)
          }}
          onAddSectionClick={handleAddSectionClick}
          onNavigateToPdp={handleNavigateToPdp}
          onNavigatePage={handlePageChange}
          addSectionMenuSeamKey={addSectionMenu?.seamKey ?? null}
          addSectionMenuAnchorX={addSectionMenu?.anchorX}
          addSectionMenuAnchorY={addSectionMenu?.anchorY}
          isAddSectionMenuExiting={isAddSectionMenuExiting}
          addSectionMenuItems={addSectionMenu ? [
            { label: 'Site assets', action: () => { spawnBlackConfetti({ clientX: addSectionMenu.anchorX, clientY: addSectionMenu.anchorY } as React.MouseEvent); handleAddSectionMenuClose() }, icon: <FaRegImages size={16} /> },
            { label: 'Custom collection', action: () => { spawnBlackConfetti({ clientX: addSectionMenu.anchorX, clientY: addSectionMenu.anchorY } as React.MouseEvent); handleAddSectionMenuClose() }, icon: <FiGrid size={16} /> },
            { label: 'Store inventory', action: () => { spawnBlackConfetti({ clientX: addSectionMenu.anchorX, clientY: addSectionMenu.anchorY } as React.MouseEvent); handleAddSectionMenuClose() }, icon: <CgShoppingCart size={16} /> },
          ] : undefined}
          onAddSectionMenuClose={handleAddSectionMenuClose}
          canvasApiRef={siteCanvasApiRef}
        />

        {/* Click-outside overlay — behind panel (z:9), dismisses on tap.
            Stays visible during exit animation to prevent block hover flash. */}
        {/* Dismiss overlay removed — scroll must remain enabled while panel is open.
            Panel dismisses via click on canvas background (onDeselectBlock). */}

        {isPanelOpen && (() => {
          // Resolve initial tab from per-section memory if within the expiry
          // window. Sections default to 'content'; hero has its own 'hero'
          // key so its tab state doesn't collide with sections.
          const memoryKey = activeSectionId ?? 'hero'
          const memoryEntry = sectionTabMemory.current.get(memoryKey)
          const initialActiveTab: 'content' | 'design' =
            memoryEntry && Date.now() - memoryEntry.closedAt <= TAB_MEMORY_EXPIRY_MS
              ? memoryEntry.tab
              : 'content'
          return (
          <IDEPanel
            code={activeSectionId ? activeSectionCode : (activeFile?.content ?? '')}
            componentName={activeSectionId ? (activeSection?.title ?? 'Section') : componentName}
            fileName={activeSectionId ? 'index.tsx' : fileName}
            activeLanguage="typescript"
            files={activeSectionId
              ? deriveComponentFiles(activeSectionCode, activeSection?.title ?? 'Section')
              : files}
            activeFileId={activeSectionId ? 'section-entry' : activeFileId}
            onSelectFile={(fileId: string) => {
              // If selecting a generated section component, switch to that section's editor
              const sectionMatch = insertedSections.find(s => `section-${s.id}` === fileId)
              if (sectionMatch) {
                setActiveSectionId(sectionMatch.id)
              } else {
                setActiveSectionId(null)
                setActiveFileId(fileId)
              }
            }}
            isExiting={isPanelExiting}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(d => !d)}
            extraProjects={insertedSections.filter(s => s.code).map(s => ({
              id: s.id,
              name: truncateTitle(s.title || 'Section'),
              fileId: `section-${s.id}`,
              htmlContent: s.html,
            }))}
            containerRef={containerRef}
            blockRef={activeSectionId ? { current: sectionRefs.current.get(activeSectionId) ?? null } as React.RefObject<HTMLDivElement | null> : blockRef}
            onDismiss={handleDismissPanel}
            onCodeChange={activeSectionId
              ? (val) => updateSectionCode(activeSectionId, val)
              : handleCodeChange}
            onPanelStateChange={handlePanelStateChange}
            onPanelWidthChange={setEditorPanelWidth}
            onAddFile={activeSectionId ? undefined : addFile}
            onReload={activeSectionId ? undefined : () => setHeroReloadKey(k => k + 1)}
            schema={activeSectionId ? activeSectionSchema : parsedSchema}
            schemaValues={activeSectionId ? activeSectionSchemaValues : heroSchemaValues}
            onSchemaChange={activeSectionId
              ? (key, val) => updateSectionSchemaValues(activeSectionId, key, val)
              : (key, val) => setHeroSchemaValues(prev => ({ ...prev, [key]: val }))}
            containerStyles={containerStyles}
            onContainerStyleChange={updateContainerStyles}
            componentTitle={activeSectionId ? truncateTitle(activeSection?.title ?? 'Section') : componentName}
            defaultView={activeSectionId ? 'schema' : 'code'}
            initialActiveTab={initialActiveTab}
            onTabChange={handleTabChange}
            onRequestSchema={activeSectionId ? handleRequestSchema : undefined}
            isGeneratedSection={!!activeSectionId}
            themePalette={themePalette}
            isSchemaLoading={activeSectionId ? isTransforming : false}
            sitePalette={themePalette}
            sectionThemeId={activeSectionId ? (themeState.sectionAssignments[activeSectionId] ?? null) : null}
            themesInUse={themeState.getThemesInUse()}
            sectionThemes={themeState.sectionThemes}
            onSectionThemeChange={activeSectionId
              ? (themeId) => handleSectionThemeChange(activeSectionId, themeId)
              : undefined}
          />
          )
        })()}
          </div>
        </div>
      </div>

      {/* ── Site Themes Panel (vendor) ── */}
      <SiteThemes isOpen={isSiteStylesOpen} themeState={themeState} onClose={() => setIsSiteStylesOpen(false)} />

      {/* ── Beacon Chat Rail (Phase 1.4) ──
          Animated wrapper around <BeaconChat>. Lives as a flex sibling at
          the root level (NOT inside the grout wrapper) so the canvas/
          toolbar reflow comes from flex redistribution — same surface
          pattern as SiteThemes. Width 0 → 342 on open. Once the inner
          BeaconChat mounts (first open) it stays mounted via
          `beaconEverOpenedRef` so reopens don't pay the ParticleSphere
          worker-init cost mid-animation. */}
      <BeaconRail
        isOpen={beaconOpen}
        everOpenedRef={beaconEverOpenedRef}
        state={beaconState}
        onClose={handleBeaconClose}
        onNewChat={handleBeaconNewChat}
        onSubmit={handleBeaconSubmit}
        onBranchCustomCode={handleBeaconBranchCustomCode}
        onBranchFluidEngine={handleBeaconBranchFluidEngine}
      />

      {/* Chat plus button active state when "Add to Prompt" dropdown is open */}
      <style>{`
        [data-menu-open] .chat-glow-wrap button:first-of-type {
          background: rgba(0,0,0,0.06) !important;
          transform: scale(1.048) !important;
        }
        [data-menu-open] .chat-glow-wrap button:first-of-type svg {
          transform: rotate(45deg);
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
        }
        /* Edit Section FAB — appears on section hover, pins within section bounds */
        .section-hover-zone:hover .edit-section-fab {
          opacity: 1 !important;
          transform: translateY(0) !important;
          pointer-events: auto !important;
        }
        .section-hover-zone:hover .edit-section-fab-sticky {
          pointer-events: auto !important;
        }
        /* Inserted (committed) section gets a 2px blue ring on hover —
           matches the vendor SectionWrapper affordance for hero / split
           so a generated section, once added to the page, behaves like
           every other section. Inset offset so the ring sits inside the
           section's bounds instead of bleeding into the gaps above and
           below. */
        .inserted-section.section-hover-zone:hover {
          outline: 2px solid #0072f0;
          outline-offset: -2px;
        }
      `}</style>
      {/* Site Themes app-level overrides — card-level visual tweaks only.
          Dialog sizing, appear/dismiss animation, and hidden-state styles
          all live in the foundations package now; don't duplicate them here. */}
      <style>{`
        [class*="_disclosure_thqg8"] svg {
          color: var(--rosetta-fg-muted) !important;
        }
        [class*="_disclosure_thqg8"][class*="_buttonBox_thqg8"] {
          background-color: var(--rosetta-bg-muted) !important;
        }
        [class*="_buttonBox_thqg8"]:hover {
          --card-background-color: #DEDEDE !important;
        }
        [class*="_disclosure_thqg8"][class*="_buttonBox_thqg8"]:hover {
          background-color: #DEDEDE !important;
        }
        /* Themes card: Aa centered + button column visible */
        [class*="_container_bx5fz"] {
          min-height: 79px;
          padding: 8px !important;
          gap: 6px !important;
          grid-template-columns: min-content 1fr 52px !important;
          align-items: center !important;
        }
        [class*="_heading_bx5fz"] {
          font-size: 32px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          aspect-ratio: auto !important;
        }
        [class*="_button_bx5fz"] {
          width: 52px !important;
          min-width: 52px !important;
          height: 52px !important;
          font-size: .55em !important;
        }
        /* Forms card: remove inner bg shape, let form UI float on card gray */
        [class*="_buttonBox_thqg8"]:has([class*="_container_8tn8q"]) [class*="_wrap_17wzg"] {
          box-shadow: none !important;
          background: transparent !important;
        }
      `}</style>
    </div>
    </SitePageContext.Provider>
  )
}

// ── Site Canvas ───────────────────────────────────────────────────────────────

/** Derive a multi-file structure from a single component code string */
function deriveComponentFiles(code: string, title: string): import('site-builder-foundation').ComponentFile[] {
  // Extract <style> blocks → styles.css
  const styleBlocks: string[] = []
  const codeWithoutStyles = code.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
    styleBlocks.push(css.trim())
    return ''
  })

  // Extract schema object → schema.json
  const schemaMatch = code.match(/export\s+const\s+schema\s*=\s*(\{[\s\S]*?\n\})/m)
  const schemaJson = schemaMatch ? schemaMatch[1] : null

  const files: import('site-builder-foundation').ComponentFile[] = [
    { id: 'section-entry', name: 'index.tsx', language: 'typescript', content: code, isEntry: true },
  ]
  if (styleBlocks.length > 0) {
    files.push({ id: 'section-styles', name: 'styles.css', language: 'css', content: styleBlocks.join('\n\n'), isEntry: false })
  }
  if (schemaJson) {
    files.push({ id: 'section-schema', name: 'schema.json', language: 'json', content: schemaJson, isEntry: false })
  }
  files.push({
    id: 'section-readme',
    name: 'readme.md',
    language: 'markdown',
    content: `# ${title}\n\nGenerated component — edit schema values in the Content and Design tabs, or modify the code directly.\n\n## Files\n- \`index.tsx\` — React component with schema and template\n- \`styles.css\` — Extracted CSS animations and custom properties\n- \`schema.json\` — Parameterizable values for the CMS controls\n`,
    isEntry: false,
  })
  return files
}

/** Truncate component titles to max 3 words */
function truncateTitle(title: string, maxWords = 3): string {
  const words = title.split(/\s+/)
  return words.length <= maxWords ? title : words.slice(0, maxWords).join(' ')
}

const BLOCK_W = 566
const BLOCK_H_BASE = 480

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

/** Placeholder that hides the foundation's generation wrapper entirely
 *  so the chat input underneath is fully interactive. Restores on unmount. */
/**
 * Inert AI orb visual for divider 0 (header ↔ hero seam). Matches the
 * closed-state appearance of the real PersistentOrb in
 * <GenerateSectionDivider> but has NO state machine, NO portal, NO
 * chat experience — clicks just trigger the prototype's confetti
 * affordance. If divider 0 ever gets the full chat experience, swap
 * this for <GenerateSectionDivider dividerIndex={0} ...> per
 * GENERATE_SECTION_DIVIDER.md ("How to extend → Migrate divider 0").
 */
function DummyAIOrb({ onClick }: { onClick: (e: React.MouseEvent) => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      role="button"
      aria-label="AI"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        width: 42,
        height: 42,
        borderRadius: 30,
        background: '#0E0E0E',
        border: '1px solid #000',
        boxShadow:
          '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)',
        cursor: 'pointer',
        overflow: 'hidden',
        transform: `scale(${hovered ? 1.048 : 1})`,
        transition: 'transform 250ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          width: 49,
          height: 49,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      >
        <BeaconBgIcon />
      </div>
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: 27,
            height: 27,
            borderRadius: 34,
            overflow: 'hidden',
            transform: 'rotate(45deg)',
            position: 'relative',
          }}
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            src={`/assets/ai-states/${hovered ? 'big_error' : 'big_awake'}.mp4`}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#fff',
              mixBlendMode: 'difference',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  )
}

function KeepOpenPlaceholder() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const wrapper = ref.current?.parentElement
    if (wrapper) wrapper.style.display = 'none'
    return () => { if (wrapper) wrapper.style.display = '' }
  }, [])
  return <div ref={ref} />
}


function ChipButton({ label, hoverLabel, pulsing, onClick }: {
  label: string
  hoverLabel?: string
  pulsing?: boolean
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const displayLabel = hovered && hoverLabel ? hoverLabel : label
  const ref = useRef<HTMLDivElement>(null)

  // Entrance: morph from the chat input's position into the chip's natural
  // position. The chat input lives inside the AddSectionDivider above us and
  // is still mounted (covered by the generationContent overlay) after submit,
  // so we can query its rect at mount time and FLIP the chip from there.
  // Falls back to a simple scale-down animation if the textarea isn't found.
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const textarea = document.querySelector('textarea[placeholder="Make it real"]') as HTMLTextAreaElement | null
    const chipRect = el.getBoundingClientRect()

    // Brief tick so layout is stable before we measure (in case the chip
    // mounts during the divider's height transition).
    const raf = requestAnimationFrame(() => {
      const freshChipRect = el.getBoundingClientRect()
      const freshTa = textarea ?? document.querySelector('textarea[placeholder="Make it real"]') as HTMLTextAreaElement | null
      const taRect = freshTa?.getBoundingClientRect()

      console.log('[ChipButton] morph attempt', {
        hasTextarea: !!freshTa,
        taRect,
        chipRect: freshChipRect,
        taVisible: freshTa?.offsetParent !== null,
      })

      if (freshTa && taRect && freshChipRect.width > 0) {
        // FLIP delta from chat input center → chip center
        const dx = (taRect.left + taRect.width / 2) - (freshChipRect.left + freshChipRect.width / 2)
        const dy = (taRect.top + taRect.height / 2) - (freshChipRect.top + freshChipRect.height / 2)

        // Non-uniform scale so the chip really starts at the chat input's
        // dimensions. The label inside is briefly stretched but the
        // animation is fast enough that it reads as a morph.
        const scaleX = taRect.width / freshChipRect.width
        const scaleY = taRect.height / freshChipRect.height

        console.log('[ChipButton] FLIP', { dx, dy, scaleX, scaleY })

        const animation = el.animate([
          {
            transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`,
            opacity: 1,
            borderRadius: '12px',
            offset: 0,
          },
          {
            transform: 'translate(0, 0) scale(1, 1)',
            opacity: 1,
            borderRadius: '20px',
            offset: 1,
          },
        ], {
          duration: 850,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        })

        animation.onfinish = () => console.log('[ChipButton] morph done')
      } else {
        // Fallback: previous entrance animation
        console.log('[ChipButton] fallback animation (no textarea found)')
        el.animate([
          { opacity: 0, transform: 'scale(1.2) translateY(-10px)' },
          { opacity: 1, transform: 'scale(1) translateY(0)' },
        ], {
          duration: 400,
          delay: 250,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        })
      }
    })

    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      ref={ref}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: hovered ? '#C8C8C8' : '#DBDBDB',
        color: '#666666',
        borderRadius: 20,
        padding: '8px 16px',
        maxWidth: 400,
        cursor: 'pointer',
        transition: 'background 0.2s ease, transform 0.2s ease',
        transform: hovered ? 'scale(1.03)' : 'scale(1)',
      }}
    >
      {!(hovered && hoverLabel) && (
        <span style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          background: '#999999',
          flexShrink: 0,
          animation: pulsing ? 'prompt-pill-pulse 1.2s ease-in-out infinite' : 'none',
        }} />
      )}
      <span style={{
        fontFamily: CLARKSON,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '16px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {displayLabel}
      </span>
    </div>
  )
}

// ── Floating chat overlay — Figma SQSP-Scratchpad node 3:1434 (May 2026 UXR) ─
// Renders below the seam when the AI chat is open: a progressive-blur backdrop
// for legibility plus 3 starter-prompt chips and a refresh button.

type Suggestion = StarterSuggestion

// Starter-suggestion pools are defined per page in `sitePages.ts`. The
// `FloatingSuggestionRow` reads pools from `useSitePage().content.starter
// SuggestionPools` so River (golf instruction) and Raquel (creative
// portfolio) each see on-brand chips.

// Helpers that drive the controlled textarea inside AddSectionDivider via the
// native value setter so React's onChange picks the change up.
function findChatTextarea(): HTMLTextAreaElement | null {
  return document.querySelector<HTMLTextAreaElement>('.chat-glow-wrap textarea')
}
function setTextareaValue(ta: HTMLTextAreaElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
  setter?.call(ta, value)
  ta.dispatchEvent(new Event('input', { bubbles: true }))
}

// Tap-to-commit: place the verbose text in the input and park the caret at
// the end so the user can keep typing or hit Enter to submit.
function commitChatInput(text: string) {
  const ta = findChatTextarea()
  if (!ta) return
  // Clear any "in-flight ghost" marker so the hover cleanup won't wipe what
  // the user just committed (and so the gray-text style flips back to primary).
  delete ta.dataset.ghosted
  setTextareaValue(ta, text)
  ta.focus({ preventScroll: true })
  ta.setSelectionRange(text.length, text.length)
  // Stop any still-running ghost-type tick — without this, its queued
  // setTimeout would fire ~22ms later and overwrite the committed value
  // with `text.slice(0, i)` (the partial ghost slice). Manifested as
  // taps on the longest suggestion truncating to ~53 chars until a
  // second tap re-committed. We cancel AFTER deleting the ghost flag so
  // cancel()'s own wipe path is a no-op (its `ghosted === 'active'` guard
  // is already false), leaving our committed value intact.
  activeGhost?.cancel()
}

// Ghost-type the verbose suggestion into the chat input's VALUE one character
// at a time, with the caret tracking the typing so it ends at the end of the
// string. Returns a cancel handle that wipes the text — but only if it's still
// flagged as ghost-state (so a tap-commit can survive the subsequent
// hover-leave cleanup).
//
// Module-level `activeGhost` ensures that any new ghost-type request cancels
// the previous one synchronously, even if the previous chip's React cleanup
// hasn't fired yet. Without this guard, hovering a second chip after the
// first one's typing completed could no-op because the previous handle's
// "ghosted" flag was still set from a stale state.
type GhostHandle = {
  text: string
  /** Soft pause: stops the ticker but leaves the typed text and ghosted
   *  flag in place. A later `ghostTypeValue` call with the SAME text
   *  resumes from the current position; a call with a different text
   *  hard-cancels (wipes) and starts fresh. */
  stop: () => void
  /** Hard cancel: stops ticker, wipes textarea, clears ghosted flag,
   *  releases activeGhost. Used by chip-to-chip transitions (different
   *  text), row-close cleanup, and commit. */
  cancel: () => void
  /** Re-engage the ticker if currently stopped. No-op if running or done. */
  resume: () => void
}

let activeGhost: GhostHandle | null = null

function ghostTypeValue(text: string): GhostHandle {
  // Same string already active (running OR soft-stopped): resume in
  // place. This breaks the layout-shift loop — when the chat pill
  // auto-expands for a multi-line ghost prompt, the chip row pushes
  // down, the chip slides out from under the cursor, mouseleave fires,
  // and SuggestionChip's cleanup calls `.stop()` (soft). The textarea
  // stays filled, the pill stays expanded, the chip stays in its
  // pushed-down position. When the user physically follows the chip
  // down and re-hovers, we resume the existing ticker from its current
  // textarea length instead of wiping + restarting from 0 (which would
  // collapse the pill, snap the chip back, re-trigger mouseenter, and
  // restart the cycle).
  if (activeGhost && activeGhost.text === text) {
    activeGhost.resume()
    return activeGhost
  }
  // Different string (chip-to-chip transition): hard-cancel the previous
  // ghost so its text is wiped before this one starts typing.
  activeGhost?.cancel()

  const ta = findChatTextarea()
  // If the user has typed real content (no ghost flag), don't clobber it.
  if (!ta || (ta.value && ta.dataset.ghosted !== 'active')) {
    return { text, stop: () => {}, cancel: () => {}, resume: () => {} }
  }
  // Reset textarea + flag before typing so the new suggestion starts
  // from a clean slate. (Skipped on the resume path above.)
  setTextareaValue(ta, '')
  ta.dataset.ghosted = 'active'
  ta.focus({ preventScroll: true })

  let stopped = false
  let cancelled = false
  let timer: ReturnType<typeof setTimeout> | null = null
  const tick = () => {
    if (cancelled || stopped) return
    // Read length from the DOM (not a closure counter) so resume after
    // stop continues from wherever the text currently is, rather than
    // a stale index that no longer matches the textarea.
    const i = ta.value.length
    if (i >= text.length) return
    const slice = text.slice(0, i + 1)
    setTextareaValue(ta, slice)
    ta.setSelectionRange(slice.length, slice.length)
    timer = setTimeout(tick, 22)
  }

  // User-direct-interrupt: any of these listeners firing means the user
  // tapped / focused / started typing into the textarea itself. That's a
  // different signal from chip-hover-leave (G15 soft-stop) — the user is
  // claiming the input, so hard-cancel: wipe the partial ghost text,
  // clear the ghosted flag (un-gating the Submit affordance), and free
  // the textarea for their own input. Attached AFTER the programmatic
  // `ta.focus({preventScroll:true})` below so the typer's own focus call
  // doesn't trip the listener.
  let userInterrupt: (() => void) | null = null
  const detachInterrupt = () => {
    if (!userInterrupt) return
    ta.removeEventListener('mousedown', userInterrupt)
    ta.removeEventListener('keydown', userInterrupt)
    ta.removeEventListener('focus', userInterrupt)
    userInterrupt = null
  }

  const handle: GhostHandle = {
    text,
    stop: () => {
      stopped = true
      if (timer) { clearTimeout(timer); timer = null }
    },
    resume: () => {
      if (cancelled || !stopped) return
      stopped = false
      tick()
    },
    cancel: () => {
      cancelled = true
      stopped = true
      if (timer) { clearTimeout(timer); timer = null }
      detachInterrupt()
      // Only wipe if a tap-commit hasn't already cleared the flag.
      if (ta.dataset.ghosted === 'active') {
        // Delete the flag before wiping so any input-event listeners that
        // run synchronously from setTextareaValue see "not ghosting anymore".
        delete ta.dataset.ghosted
        setTextareaValue(ta, '')
        // React's controlled textarea sometimes lags on the first wipe (the
        // onChange has to commit a state update). Re-wipe next frame if the
        // value somehow restored itself.
        requestAnimationFrame(() => {
          if (ta.value !== '' && ta.dataset.ghosted !== 'active') {
            setTextareaValue(ta, '')
          }
        })
      }
      if (activeGhost === handle) activeGhost = null
    },
  }
  userInterrupt = () => handle.cancel()
  ta.addEventListener('mousedown', userInterrupt)
  ta.addEventListener('keydown', userInterrupt)
  ta.addEventListener('focus', userInterrupt)
  activeGhost = handle
  tick()
  return handle
}

/** Public hard-cancel handle for callers outside ghostTypeValue (e.g.
 *  row-close cleanup) that need to wipe whatever ghost is active without
 *  knowing which chip owns it. */
function cancelActiveGhost() {
  activeGhost?.cancel()
}

// Five-stop ambient drop shadow from Figma node 3:1536 (matches notes elsewhere
// in the design system — outer stops are nearly invisible but they soften the
// edge of the falloff so the chips read as floating).
const CHIP_SHADOW = [
  '0px 227px 64px 0px rgba(0,0,0,0)',
  '0px 145px 58px 0px rgba(0,0,0,0.01)',
  '0px 82px 49px 0px rgba(0,0,0,0.02)',
  '0px 36px 36px 0px rgba(0,0,0,0.04)',
  '0px 9px 20px 0px rgba(0,0,0,0.05)',
].join(', ')

const CHIP_CASCADE_STAGGER_MS = 70
const CHIP_CASCADE_DURATION_MS = 360
const CHIP_CASCADE_EASING = 'cubic-bezier(0.22, 1.15, 0.36, 1)'

// Z-axis cascade: scale from 0 → 1 around the chip's center, staggered by index.
function useChipCascade(ref: React.RefObject<HTMLElement | null>, index: number) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const anim = el.animate(
      [
        { transform: 'scale(0)', opacity: 0 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      {
        duration: CHIP_CASCADE_DURATION_MS,
        delay: index * CHIP_CASCADE_STAGGER_MS,
        easing: CHIP_CASCADE_EASING,
        fill: 'backwards',
      },
    )
    return () => anim.cancel()
  }, [ref, index])
}

const CHIP_HOVER_SCALE = 1.04

function SuggestionChip({ suggestion, onClick, index }: { suggestion: Suggestion; onClick: () => void; index: number }) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useChipCascade(ref, index)

  // Ghost-type the verbose prompt into the chat input on hover. On
  // hover-leave we SOFT-STOP (no wipe) so the typed text and the
  // expanded pill stay in place — otherwise the wipe would collapse
  // the pill, snap the chip back under the cursor, and re-fire
  // mouseenter, restarting typing from char 0 in an infinite loop.
  // A re-hover of the SAME chip resumes from where typing stopped
  // (handled inside ghostTypeValue). Hard cancel only happens on
  // chip-to-chip transitions (different verbose), commit, or row-close.
  useEffect(() => {
    if (!hovered) return
    const handle = ghostTypeValue(suggestion.verbose)
    return () => handle.stop()
  }, [hovered, suggestion.verbose])

  // Spring-on-tap: brief dip to the default size and rebound back to hover
  // size, giving the click a tactile "press" feel.
  const springTap = () => {
    ref.current?.animate(
      [
        { transform: `scale(${CHIP_HOVER_SCALE})` },
        { transform: 'scale(1)', offset: 0.45 },
        { transform: `scale(${CHIP_HOVER_SCALE})` },
      ],
      { duration: 260, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'none' },
    )
  }

  return (
    <div
      ref={ref}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); springTap(); onClick() }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '11px 22px',
        background: '#FFFFFF',
        border: '1px solid rgba(14, 14, 14, 0.06)',
        borderRadius: 44,
        boxShadow: CHIP_SHADOW,
        cursor: 'pointer',
        fontFamily: CLARKSON,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '16px',
        color: '#767676',
        whiteSpace: 'nowrap',
        transformOrigin: 'center',
        transform: hovered ? `scale(${CHIP_HOVER_SCALE})` : 'scale(1)',
        transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {suggestion.short}
    </div>
  )
}

function RefreshChip({ onClick, index }: { onClick?: () => void; index: number }) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLImageElement>(null)
  useChipCascade(ref, index)

  // Spin the glyph counter-clockwise once on each hover-in. Web Animations API
  // (vs CSS transition) so the rotation only plays on the entry edge — leaving
  // hover instantly snaps back to 0° rather than running the rotation in
  // reverse.
  useEffect(() => {
    if (!hovered) return
    iconRef.current?.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-180deg)' }],
      { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' },
    )
  }, [hovered])

  return (
    <div
      ref={ref}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 38,
        height: 38,
        background: '#FFFFFF',
        border: '1px solid rgba(14, 14, 14, 0.06)',
        borderRadius: 44,
        boxShadow: CHIP_SHADOW,
        cursor: 'pointer',
        color: '#767676',
        transformOrigin: 'center',
        transform: hovered ? `scale(${CHIP_HOVER_SCALE})` : 'scale(1)',
        transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      title="Refresh suggestions"
    >
      <img
        ref={iconRef}
        src="/assets/refresh-glyph.svg"
        width={14}
        height={14}
        alt=""
        style={{ display: 'block' }}
      />
    </div>
  )
}

// Cursor-follow tuning. Both layers always drift by `BASE_PX`, and whichever
// row the cursor is closer to gets an extra `BOOST_PX` on top — gives a sense
// of depth (the closer layer pops toward the cursor while the farther layer
// stays calm). Tuned subtler than the vendor's default 6px.
const FOLLOW_BASE_PX = 2
const FOLLOW_BOOST_PX = 3

// Blur scrim split out of FloatingSuggestionRow so it can sit at z:1 in the
// canvas root stacking context — beneath the section's BlockHover outline
// (vendor z:2) — while the chip row stays inside the divider's z:50 wrapper
// above the outline. The result: hovering a block while the chat is open
// renders the block's blue ring *over* the blur but *under* the chips.
function FloatingBlurScrim({ visible, anchorY }: { visible: boolean; anchorY: number | null }) {
  const [mounted, setMounted] = useState(visible)
  // Separate `entered` flag so the scrim can mount at opacity:0 and
  // then transition to opacity:1 on the next frame. Without this,
  // `mounted` and `visible` flip together on first render and the
  // opacity:1 → 0 transition never has a chance to interpolate.
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    if (visible) {
      setMounted(true)
      const r = requestAnimationFrame(() => setEntered(true))
      return () => cancelAnimationFrame(r)
    }
    setEntered(false)
    const t = setTimeout(() => setMounted(false), 450)
    return () => clearTimeout(t)
  }, [visible])
  if (!mounted) return null
  const layerOpacity = entered ? 1 : 0
  const layerTransition = 'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)'
  // Progressive blur — two stacked backdrop-filter layers compose
  // graduated blur strength across the height. Single-layer
  // backdrop-filter can only produce uniform blur with mask-driven
  // visibility (which reads as "haze, less visible" in the middle
  // rather than "less blur"). Two layers approximate the iOS-style
  // progressive blur:
  //
  //   Strong layer  : blur(22px), short, masked to top region only
  //   Soft layer    : blur(7px), longer, masked across full range
  //
  // Where strong's mask is opaque, both layers stack ⇒ effective
  // heavy blur. Where strong fades out, only soft remains ⇒ medium
  // blur. Where soft fades out, content becomes crisp.
  //
  // Both portaled to body so backdrop-filter reaches section
  // content (canvas tree stacking-context isolation otherwise
  // clips backdrop-filter's effective region).
  const strongLayer = (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        top: anchorY ?? 0,
        height: 200,
        pointerEvents: 'none',
        zIndex: 39,
        opacity: layerOpacity,
        transition: layerTransition,
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        maskImage: 'linear-gradient(to bottom, black 0%, black 30%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 30%, transparent 100%)',
      }}
    />
  )
  const softLayer = (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        top: anchorY ?? 0,
        height: 380,
        pointerEvents: 'none',
        zIndex: 40,
        opacity: layerOpacity,
        transition: layerTransition,
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        maskImage: 'linear-gradient(to bottom, black 0%, black 30%, rgba(0,0,0,0.45) 65%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 30%, rgba(0,0,0,0.45) 65%, transparent 100%)',
      }}
    />
  )
  return ReactDOM.createPortal(<>{strongLayer}{softLayer}</>, document.body)
}

function FloatingSuggestionRow({ visible, anchorY }: { visible: boolean; anchorY: number | null }) {
  // Stay mounted briefly after `visible` flips to false so the fade-out runs.
  const [mounted, setMounted] = useState(visible)
  useEffect(() => {
    if (visible) { setMounted(true); return }
    const t = setTimeout(() => setMounted(false), 250)
    return () => clearTimeout(t)
  }, [visible])

  // Per-page suggestion pools — River sees golf-service chips, Raquel keeps
  // the original creative-portfolio set. Cycle pools on refresh. Reset to
  // pool 0 each time the row reopens so the user always sees the canonical
  // suggestions first.
  const pagePools = useSitePage().content.starterSuggestionPools
  const [poolIdx, setPoolIdx] = useState(0)
  const [swapping, setSwapping] = useState(false)
  useEffect(() => { if (visible) setPoolIdx(0) }, [visible])

  // Follow the chat pill's actual height so the chip row keeps a constant
  // 32px gap below the pill's bottom edge as it expands for multi-line
  // prompts. The vendored pill is centered on the seam via
  // `transform: translateY(-50%)`, so its bottom edge sits at +pillH/2 below
  // the seam. Chip-row top = pillH/2 + 32 keeps the gap stable.
  const SEAM_TO_CHIP_GAP = 32
  const [pillHeight, setPillHeight] = useState(56)
  // Read anchorY through a ref inside tryAttach so the latest seam Y is
  // available without re-running the effect on every scroll-driven anchor
  // update (which would tear down + re-attach the ResizeObserver each frame).
  const anchorYRef = useRef(anchorY)
  anchorYRef.current = anchorY
  useEffect(() => {
    if (!visible) return
    let ro: ResizeObserver | null = null
    let rafId: number | null = null
    let attempts = 0
    const tryAttach = () => {
      // Scope to THIS seam's pill, not just the first `.chat-glow-wrap` in
      // DOM. During a seam-to-seam chat handoff, the previous seam's pill
      // chrome is still rendering its 500ms closing animation while the
      // new seam's pill chrome has just mounted — `querySelector` returns
      // whichever portal is earlier in `<body>`, which is typically the
      // OLD seam. When that pill later unmounts, Chrome fires a final
      // `ResizeObserver` callback with `contentRect.height = 0`, which
      // collapses the chip row's `SEAM_TO_CHIP_GAP` (chip top jumps from
      // `anchorY + 27 + 32` to `anchorY + 0 + 32`, pinning the row flush
      // against the new pill's bottom edge — minus a few px). Picking the
      // pill whose vertical center matches our `anchorY` keeps the
      // observer on the right pill so the unmount of the old pill is
      // irrelevant. Repro: open chat at seam A, then click + Add Section
      // at seam B without closing A.
      const pills = document.querySelectorAll<HTMLElement>('.chat-glow-wrap')
      if (pills.length === 0) {
        if (attempts++ < 60) rafId = requestAnimationFrame(tryAttach)
        return
      }
      let pill: HTMLElement = pills[0]
      const aY = anchorYRef.current
      if (pills.length > 1 && aY != null) {
        let bestDist = Infinity
        for (const p of pills) {
          const r = p.getBoundingClientRect()
          const c = r.top + r.height / 2
          const d = Math.abs(c - aY)
          if (d < bestDist) { bestDist = d; pill = p }
        }
      }
      setPillHeight(pill.getBoundingClientRect().height)
      ro = new ResizeObserver(([entry]) => {
        // Belt-and-braces guard: a height=0 reading means the observed
        // element was unmounted (Chrome fires once with zero dimensions
        // before the observer detaches). Ignoring it keeps the last good
        // pillHeight in case scoping above ever picks a doomed pill.
        const h = entry.contentRect.height
        if (h > 0) setPillHeight(h)
      })
      ro.observe(pill)
    }
    rafId = requestAnimationFrame(tryAttach)
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      ro?.disconnect()
    }
  }, [visible])

  // Row-close cleanup: when the chat row closes, hard-cancel any active
  // ghost so a stale handle (referencing the now-unmounted textarea)
  // doesn't outlive the session. SuggestionChip's per-hover cleanup
  // only soft-stops to avoid the layout-shift loop; this is the catch-
  // all that actually wipes when the chat is dismissed.
  useEffect(() => {
    if (visible) return
    cancelActiveGhost()
  }, [visible])

  const handleRefresh = () => {
    setSwapping(true)
    setTimeout(() => {
      setPoolIdx((i) => (i + 1) % pagePools.length)
      setSwapping(false)
    }, 160)
  }
  // `% pagePools.length` defends against a page swap that shortens the
  // pool list while the row is open and `poolIdx` is still pointing past
  // the new end.
  const suggestions = pagePools[poolIdx % pagePools.length]

  // Cursor-follow with proximity-based parallax. We override the vendored
  // AddSectionDivider's translateX on its pill container — registering on
  // document mousemove later than the vendor means our handler runs second
  // and our value wins. The chip wrapper gets the same treatment, weighted
  // inversely so whichever layer the cursor is closer to drifts more.
  const followRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!visible) return
    const onMove = (e: MouseEvent) => {
      const followEl = followRef.current
      if (!followEl) return

      const pill = document.querySelector<HTMLElement>('.chat-glow-wrap')
      // The vendor's translateX target is the parent of `.chat-glow-wrap`
      // (`Y.current` in the source) — that's the element with the 0.6s
      // transform transition.
      const pillContainer = pill?.parentElement ?? null

      const xNorm = (e.clientX / window.innerWidth - 0.5) * 2

      // Vertical proximity blend: 0 at chat-pill center, 1 at chip-row center.
      let t = 0.5
      if (pill) {
        const pillRect = pill.getBoundingClientRect()
        // Blur scrim moved out (FloatingBlurScrim) — chip row is now the
        // first child of followEl, not the second.
        const chipRow = followEl.children[0] as HTMLElement | undefined
        const chipRect = chipRow?.getBoundingClientRect()
        const chatY = pillRect.top + pillRect.height / 2
        const chipsY = chipRect ? chipRect.top + chipRect.height / 2 : chatY + 80
        const range = chipsY - chatY
        if (range > 0) {
          t = Math.max(0, Math.min(1, (e.clientY - chatY) / range))
        }
      }

      const chatPx = FOLLOW_BASE_PX + FOLLOW_BOOST_PX * (1 - t)
      const chipsPx = FOLLOW_BASE_PX + FOLLOW_BOOST_PX * t

      if (pillContainer) {
        pillContainer.style.transform = `translateX(${xNorm * chatPx}px)`
      }
      followEl.style.transform = `translateX(${xNorm * chipsPx}px)`
    }
    document.addEventListener('mousemove', onMove)
    return () => document.removeEventListener('mousemove', onMove)
  }, [visible])

  if (!mounted) return null
  // Portaled to body so the chip row paints above FloatingBlurScrim
  // (both at body level, scrim z:79, chips z:80 — mirrors PreviewMode's
  // bottom-chrome stack). Position is anchored to the seam via the
  // `--gsd-d1-anchor-y` CSS var maintained by the rAF scroll listener.
  const node = (
    <div
      ref={followRef}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        // Chips above the blur scrim (z:40) and at parity with the
        // chat pill (z:50 via GSD). Pill and chips don't overlap so
        // z parity is fine; both paint above the scrim.
        zIndex: 50,
        // Match the pill's transform timing so the two pieces stay glued.
        transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          // Anchored to the seam via CSS var; chip-row y = seam Y +
          // pill bottom-half + 32px gap. Tracks the live pill height so
          // the row pushes down in lockstep as the chat input expands
          // for multi-line ghost text. (The hover-loop that this
          // tracking used to trigger is now broken by ghostTypeValue's
          // soft-stop + resume — see comments in SuggestionChip.)
          top: (anchorY ?? 0) + pillHeight / 2 + SEAM_TO_CHIP_GAP,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 11,
          opacity: visible ? 1 : 0,
          // No `top` transition: the ResizeObserver above streams the pill's
          // animated height frame-by-frame, so we re-render `top` on every
          // animation frame already. Adding a transition here would replay a
          // second 220ms ease on top of each update — visible as a stagger.
          transition: 'opacity 250ms cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: visible ? 'auto' : 'none',
        }}
      >
        <div
          key={poolIdx}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            opacity: swapping ? 0 : 1,
            transition: 'opacity 160ms ease',
          }}
        >
          {suggestions.map((s, i) => (
            <SuggestionChip
              key={s.short}
              suggestion={s}
              onClick={() => commitChatInput(s.verbose)}
              index={i}
            />
          ))}
          <RefreshChip onClick={handleRefresh} index={suggestions.length} />
        </div>
      </div>
    </div>
  )
  return ReactDOM.createPortal(node, document.body)
}

// ── Beacon Rail ──────────────────────────────────────────────────────────
//
// Animated wrapper around <BeaconChat>. Width animates 0 → 342 on open;
// the inner BeaconChat sits at its intrinsic 342px and the parent's
// `overflow: hidden` reveals it as the rail expands. Once the inner
// BeaconChat mounts (driven by `everOpenedRef`), it stays mounted forever
// so the heavy ParticleSphere worker only initializes once.

interface BeaconRailProps {
  isOpen: boolean
  everOpenedRef: React.MutableRefObject<boolean>
  state: BeaconState
  onClose: () => void
  onNewChat: () => void
  onSubmit: (prompt: string) => void
  onBranchCustomCode: (prompt: string) => void
  onBranchFluidEngine: (prompt: string) => void
}

const BEACON_RAIL_WIDTH = 342
const BEACON_RAIL_TRANSITION = 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)'

function BeaconRail({
  isOpen,
  everOpenedRef,
  state,
  onClose,
  onNewChat,
  onSubmit,
  onBranchCustomCode,
  onBranchFluidEngine,
}: BeaconRailProps) {
  // We only mount the inner BeaconChat once the user has opened the panel
  // at least once. After that we keep it mounted across closes so the
  // ParticleSphere worker boot cost is paid exactly once.
  const mounted = everOpenedRef.current || isOpen

  return (
    <div
      aria-hidden={!isOpen}
      style={{
        width: isOpen ? BEACON_RAIL_WIDTH : 0,
        height: '100%',
        flexShrink: 0,
        overflow: 'hidden',
        transition: BEACON_RAIL_TRANSITION,
        background: 'var(--rosetta-bg-inset)',
        position: 'relative',
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      <div
        style={{
          width: BEACON_RAIL_WIDTH,
          height: '100%',
          opacity: isOpen ? 1 : 0,
          transition: 'opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {mounted && (
          <BeaconChat
            state={state}
            onClose={onClose}
            onNewChat={onNewChat}
            onSubmit={onSubmit}
            onBranchCustomCode={onBranchCustomCode}
            onBranchFluidEngine={onBranchFluidEngine}
          />
        )}
      </div>
    </div>
  )
}

// Page-level section descriptor consumed by `renderSeamedSections` (defined
// inside SiteCanvas). Each entry is one static `[data-section-id]` node;
// the helper interleaves seams between them and threads `commonProps`
// (currently just `disabled`) through the render callback so sections that
// dim during canvas blur work uniformly across pages. The `render` callback
// is invoked with no enforced props beyond `commonProps` — pages are free to
// close over slug/state in the callback (e.g. PDP passes `product` into
// `<ClubFittingHero product={product} />`).
export type SeamedSectionEntry = {
  id: string
  render: (commonProps: { disabled: boolean }) => React.ReactNode
}

function SiteCanvas({
  isSelected,
  isAnnotationExiting,
  isPanelOpen,
  onSelectBlock,
  onDeselectBlock,
  onOpenIDE,
  showGrid,
  blockRef,
  focusedCanvas,
  snappedSide,
  editorPanelWidth = 575,
  onBlockPicked,
  heroReloadKey,
  blockPositions,
  setBlockPos,
  ideas,
  isGenerating,
  ideaError,
  activeSeamKey,
  pipelineStatus,
  onPromptSubmit,
  onDismissIdeas,
  onIdeaTransform,
  previewState,
  setPreviewState,
  regenerateIdeaInPlace,
  failedPositions,
  retryingPositions,
  retryPosition,
  completedPositions,
  previewMeasuredHeight,
  setPreviewMeasuredHeight,
  gapSnapMode,
  setGapSnapMode,
  insertedSections,
  setInsertedSections: _setInsertedSections,
  onInsertSection,
  palette,
  buttonPack,
  sectionThemeBgs,
  sectionThemeIds,
  activeSectionId,
  activeSectionSchema,
  activeSectionSchemaValues,
  containerStyles: containerStylesProp,
  sectionRefs,
  onSectionVisibility,
  onSectionSelect,
  onSectionAskFollowUp,
  onSectionRemove,
  onArchiveVariants,
  isCarouselExiting,
  onCarouselExitComplete,
  activePrompt = '',
  keepOpenSeamKey = null,
  onChipFollowUp,
  onAddSectionClick,
  onNavigateToPdp,
  onNavigatePage,
  addSectionMenuSeamKey,
  addSectionMenuAnchorX,
  addSectionMenuAnchorY,
  isAddSectionMenuExiting,
  addSectionMenuItems,
  onAddSectionMenuClose,
  canvasApiRef,
  evaluatingSeamKey,
  clarifyingState,
  onClarifyingComplete,
  onClarifyingCancel,
}: {
  isSelected: boolean
  isAnnotationExiting: boolean
  isPanelOpen: boolean
  onSelectBlock: () => void
  onDeselectBlock: () => void
  onOpenIDE: () => void
  showGrid: 'off' | 'columns' | 'fluid'
  blockRef: React.RefObject<HTMLDivElement | null>
  focusedCanvas: boolean
  snappedSide: 'left' | 'right' | null
  editorPanelWidth?: number
  onBlockPicked: (sectionId: string, blockName: string) => void
  heroReloadKey: number
  blockPositions: Record<string, { left: number; top: number }>
  setBlockPos: (id: string, left: number, top: number) => void
  ideas: import('./hooks/useIdeaGeneration').IdeaItem[]
  isGenerating: boolean
  ideaError: string | null
  activeSeamKey: string | null
  pipelineStatus: import('./hooks/useIdeaGeneration').PipelineStatus
  onPromptSubmit: (prompt: string, seamKey: string) => void
  onDismissIdeas: (seamKey: string) => void
  onIdeaTransform?: (htmlContent: string, title: string, sectionId: string) => void
  previewState: PreviewState | null
  setPreviewState: React.Dispatch<React.SetStateAction<PreviewState | null>>
  regenerateIdeaInPlace: (position: number, seamKey: string, composedPrompt: string) => Promise<void>
  failedPositions: Set<number>
  retryingPositions: Set<number>
  retryPosition: (position: number) => Promise<void>
  completedPositions: number[]
  previewMeasuredHeight: number
  setPreviewMeasuredHeight: React.Dispatch<React.SetStateAction<number>>
  gapSnapMode: boolean
  setGapSnapMode: React.Dispatch<React.SetStateAction<boolean>>
  insertedSections: Array<{ id: string; html: string; dividerKey: string; code: string; schemaValues: Record<string, unknown>; title: string; providedSchema?: TabbedComponentSchema }>
  setInsertedSections: React.Dispatch<React.SetStateAction<Array<{ id: string; html: string; dividerKey: string; code: string; schemaValues: Record<string, unknown>; title: string; providedSchema?: TabbedComponentSchema }>>>
  onInsertSection: (sid: string, rawHtml: string, title: string, dividerKey: string, schema?: TabbedComponentSchema) => void
  palette: string[]
  buttonPack: ButtonPack
  sectionThemeBgs: Record<string, string>
  sectionThemeIds: Record<string, SectionThemeId>
  activeSectionId?: string | null
  activeSectionSchema?: import('./types/schema-extensions').TabbedComponentSchema | null
  activeSectionSchemaValues?: Record<string, unknown>
  containerStyles?: import('./types/schema-extensions').ContainerStyles
  sectionRefs: React.MutableRefObject<Map<string, HTMLDivElement | null>>
  onSectionVisibility?: (sectionId: string, isVisible: boolean) => void
  onSectionSelect?: (sectionId: string) => void
  onSectionAskFollowUp?: (sectionId: string) => void
  onSectionRemove?: (sectionId: string) => void
  onArchiveVariants?: (sectionId: string, ideas: import('./hooks/useIdeaGeneration').IdeaItem[], committedPosition: number) => void
  isCarouselExiting?: boolean
  onCarouselExitComplete?: () => void
  activePrompt?: string
  keepOpenSeamKey?: string | null
  onChipFollowUp?: (seamKey: string) => void
  onAddSectionClick?: (e: React.MouseEvent, seamKey: string) => void
  onNavigateToPdp?: (slug: string) => void
  onNavigatePage?: (id: SitePageId) => void
  addSectionMenuSeamKey?: string | null
  addSectionMenuAnchorX?: number
  addSectionMenuAnchorY?: number
  isAddSectionMenuExiting?: boolean
  addSectionMenuItems?: Array<{ label: string; action: () => void; icon?: React.ReactNode; border?: boolean }>
  onAddSectionMenuClose?: () => void
  canvasApiRef?: React.MutableRefObject<{
    findNearestSeam: () => SeamDescriptor | null
    openSeamAndScroll: (key: string) => void
  } | null>
  evaluatingSeamKey: string | null
  clarifyingState: { seamKey: string; prompt: string; questions: ClarifyingQuestion[] } | null
  onClarifyingComplete: (answers: ClarifyingAnswer[]) => void
  onClarifyingCancel: () => void
}) {
  const { id: activePageId, content: pageContent } = useSitePage()
  const isRiverActive = pageContent.brandWordmark === 'river'
  // `pageId` participates in seam keys and only differentiates Raquel from
  // the River-family pages — interior River pages (river-pdp,
  // river-programs) share the homepage's seam scope so any in-flight
  // insertion keys still resolve after a page swap.
  const pageId = isRiverActive ? 'river' : 'raquel'
  // Position numbers the active page expects (Raquel: [1]; everything
  // else: [0, 1, 2]). Drives the IdeaCarousel grid + skeleton/shimmer
  // selection and the Raquel-auto-PreviewMode detection in App.
  const pageSpectrumPositions = useMemo(
    () => getPositionsForPage(activePageId).map(p => p.position),
    [activePageId],
  )
  // PDP slug — read once per activePageId flip so the page reflects the
  // selected product without listening to storage events from other tabs.
  // Phase 1.2 will replace this with a navigation handler that writes the
  // slug + sets activePageId in the same render commit.
  const pdpSlug = useMemo(() => loadRiverPdpSlug(), [activePageId])
  // Seam-key builder bound to the active page. Call sites construct keys
  // for explicit (above, below) section-id pairs — these are the FKs in
  // `insertedSections[].dividerKey` and the keys for chatOpenKeys /
  // dividerWrapperRefs. 1.0.c switches to deriving these from
  // useDiscoveredSeams() directly; for now they're hardcoded to match
  // existing seam topology.
  const seam = useCallback(
    (above: string | null, below: string | null) => buildSeamKey(pageId, above, below),
    [pageId],
  )

  // Wrapper refs keyed by seamKey. Each renderDividerSeam call writes its
  // wrapper element into this map; the four consumers (commitIdeaToPage,
  // previewScroll, addSectionMenu positioning, the wrapper-ref slot) read
  // by seamKey. Replaced the prior numeric-array model in 1.0.a so the
  // ref slot survives the insertion-order shift the new seam discovery
  // model produces.
  const dividerWrapperRefs = useRef<Map<string, HTMLDivElement | null>>(new Map())

  // Which seams currently have their GSD chat open. Replaces the prior
  // divider0/1/2/3ChatOpen quartet so the multi-chat capability survives
  // the foundation refactor (see plan §1.0.a + 1.0.c). Drives
  // FloatingBlurScrim, FloatingSuggestionRow, and EditSection FAB
  // suppression on neighboring sections.
  const [chatOpenKeys, setChatOpenKeys] = useState<Set<string>>(() => new Set())
  const setSeamChatOpen = useCallback((seamKey: string, open: boolean) => {
    setChatOpenKeys(prev => {
      const has = prev.has(seamKey)
      if (open === has) return prev
      const next = new Set(prev)
      if (open) next.add(seamKey)
      else next.delete(seamKey)
      return next
    })
  }, [])

  // Header ↔ hero seam — proximity hover state for the inert
  // AddSection + DummyAIOrb row (Raquel-only). Same 22px band behavior
  // as the GSD's closed-row gate. Side-effect: hovering the header
  // hides the row (mouse is far above the seam), which is what the
  // user wants when the Edit Site Header scrim is active. River uses
  // the full chat XP here, so this hover state is unused there.
  const raquelTopSeamKey = useMemo(() => seam('__top__', 'hero'), [seam])
  const [topSeamHovered, setTopSeamHovered] = useState(false)
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const wrap = dividerWrapperRefs.current.get(raquelTopSeamKey)
      if (!wrap) return
      const rect = wrap.getBoundingClientRect()
      // Wrapper has height 0 (floatWrapStyle idle), so rect.top IS the
      // seam Y. Use a tolerance band of 22px above and below.
      const dy = Math.abs(e.clientY - rect.top)
      setTopSeamHovered(dy <= 22)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [raquelTopSeamKey])

  // ── Seam discovery + single anchor loop ────────────────────────────────
  // useDiscoveredSeams walks the canvas for [data-section-id] children and
  // builds SeamDescriptors keyed by `${pageId}::${aboveId}::${belowId}`.
  // It's the source of truth for which seams exist on the active page —
  // replacing the per-divider hardcoded anchor selectors (divider0Anchor,
  // divider1Anchor, divider2Anchor, divider3Anchor) and the useDividerAnchor
  // hook that 1.0.d retires.
  const canvasRef = useRef<HTMLDivElement>(null)
  // Reset canvas scroll to top when the user swaps pages (Raquel ⇄ River).
  // Without this the new page mounts at the prior page's scroll offset,
  // landing the user partway down a layout they're seeing for the first time.
  useEffect(() => {
    canvasRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [pageId])
  const discoveredSeams = useDiscoveredSeams(canvasRef, pageId)
  const discoveredSeamMap = useMemo(() => {
    const m = new Map<string, typeof discoveredSeams[number]>()
    for (const s of discoveredSeams) m.set(s.key, s)
    return m
  }, [discoveredSeams])

  // Imperative handle for App-level callers (Beacon's Custom Code branch
  // is the only consumer today). Keeps seam-discovery state inside
  // SiteCanvas while letting App.tsx trigger seam-targeted actions
  // without prop-drilling discoveredSeams + setSeamChatOpen up two layers.
  useEffect(() => {
    if (!canvasApiRef) return
    canvasApiRef.current = {
      findNearestSeam: () => nearestSeamToViewportCenter(discoveredSeams),
      openSeamAndScroll: (key: string) => {
        setSeamChatOpen(key, true)
        const seam = discoveredSeamMap.get(key)
        const target = seam?.sectionBelowEl ?? seam?.sectionAboveEl
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      },
    }
    return () => {
      if (canvasApiRef.current) canvasApiRef.current = null
    }
  }, [canvasApiRef, discoveredSeams, discoveredSeamMap, setSeamChatOpen])

  // Per-seam React anchor state. Drives non-active GSDs' positioning
  // (closed-row hover affordance, etc.) where sub-frame freshness
  // doesn't matter. Active-seam sub-frame tracking happens via the
  // rAF loop below, which writes `--gsd-active-anchor-*` directly.
  const [seamAnchors, setSeamAnchors] = useState<Map<string, { x: number; y: number }>>(() => new Map())
  useEffect(() => {
    const measure = () => {
      const next = new Map<string, { x: number; y: number }>()
      for (const seam of discoveredSeams) {
        const el = seam.sectionBelowEl
        if (!el) continue
        const r = el.getBoundingClientRect()
        next.set(seam.key, { x: r.left + r.width / 2, y: r.top })
      }
      setSeamAnchors(prev => {
        if (prev.size !== next.size) return next
        for (const [k, v] of next) {
          const p = prev.get(k)
          if (!p || p.x !== v.x || p.y !== v.y) return next
        }
        return prev
      })
    }
    // Scroll must re-measure too, otherwise non-active seams' anchors go
    // stale the moment the user scrolls — their GSDs read `anchor.y`
    // straight from this Map (no CSS-var fallback for non-active seams),
    // so a stale anchor leaves the closed-row pinned to the old viewport
    // Y while the actual seam scrolls away. That breaks the proximity
    // gate and the lockup never appears at the seam the user is hovering
    // (manifests as: orb activates ONLY at the topmost seam, which
    // happens to be at the page top and never needs scrolling). Capture
    // phase catches scroll from the canvas scroller as well as window.
    let rafScheduled = false
    let rafId = 0
    const onScroll = () => {
      if (rafScheduled) return
      rafScheduled = true
      rafId = requestAnimationFrame(() => {
        rafScheduled = false
        measure()
      })
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, true)
    // SeamRail wrapper height tracks its gap div (350 open / 0 collapsed)
    // via a CSS `height 400ms` transition. That transition fires neither
    // scroll nor resize, so without observing the wrappers, anchors for
    // every seam below an active generation go stale by the gap height
    // through the open→collapse cycle — leaving the post-dismiss orb
    // pinned ~350px below the actual seam (see GSD closed-row at
    // src/components/GenerateSectionDivider/index.tsx:577 which falls
    // back to `anchor.y` once `liveAnchorKey` clears). ResizeObserver
    // fires on every animation frame of the transition; onScroll's rAF
    // debounce coalesces them into one measure() per frame.
    const ro = new ResizeObserver(onScroll)
    for (const el of dividerWrapperRefs.current.values()) {
      if (el) ro.observe(el)
    }
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll, true)
      ro.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [discoveredSeams, insertedSections])

  // Single rAF anchor loop — unbounded while activeSeamKey or
  // keepOpenSeamKey is set. Replaces:
  //   (a) splitMode1ForAnchor's 600ms bounded loop
  //   (b) divider1Anchor's inline scroll listener
  //   (c) useDividerAnchor's per-seam scroll/resize listeners
  // Writes `--gsd-active-anchor-x/y` to document.body. SeamRail
  // forwards `gsd-active` as the anchorVarPrefix to its GSD when
  // the seam is active, so the active pill gets sub-frame anchor
  // freshness through scroll + the gap-expand animation.
  // keepOpenSeamKey is OR'd in so the brief window between dismiss
  // and re-prompt during Ask Follow Up keeps tracking alive.
  // clarifyingState.seamKey is OR'd in so the orb stays glued during
  // the questionnaire-mode gap-open window (before generate() fires
  // and sets activeSeamKey).
  const liveAnchorKey = activeSeamKey ?? keepOpenSeamKey ?? clarifyingState?.seamKey ?? null
  useEffect(() => {
    if (!liveAnchorKey) {
      document.body.style.removeProperty('--gsd-active-anchor-x')
      document.body.style.removeProperty('--gsd-active-anchor-y')
      return
    }
    const seam = discoveredSeamMap.get(liveAnchorKey)
    const el = seam?.sectionBelowEl ?? null
    if (!el) return
    let rafId = 0
    const tick = () => {
      const r = el.getBoundingClientRect()
      document.body.style.setProperty('--gsd-active-anchor-x', `${r.left + r.width / 2}px`)
      document.body.style.setProperty('--gsd-active-anchor-y', `${r.top}px`)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [liveAnchorKey, discoveredSeamMap])

  // Mouse proximity → seam keys within 28px. Drives the edge-to-edge
  // seam line opacity at each <SeamRail />. Reads seamAnchors (React
  // state — frame-stale during gap animation, but the active seam
  // doesn't need the line cue while generating so the staleness is
  // imperceptible).
  const [nearSeamKeys, setNearSeamKeys] = useState<Set<string>>(() => new Set())
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const next = new Set<string>()
      for (const [key, anchor] of seamAnchors) {
        if (Math.abs(e.clientY - anchor.y) <= 28) next.add(key)
      }
      setNearSeamKeys(prev => {
        if (prev.size === next.size && [...prev].every(v => next.has(v))) return prev
        return next
      })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [seamAnchors])

  // VariantsCounter + SubmitTooltip used to be portaled into vendor's
  // chat-glow-wrap subtree (driven by an `expandedDivider` MutationObserver
  // + a polling effect that wired the data-submit-state attribute). With
  // divider 1 fully migrated to <GenerateSectionDivider> and divider 0
  // simplified to inert buttons, vendor's chat-input no longer renders —
  // the variants counter and tooltip are now rendered locally inside
  // PillChrome itself, gated on `effectiveSubmitActive` from React state.
  const [variantCount, setVariantCount] = useState(3)

  // Clicking outside the AddSection dropdown should dismiss it.
  useEffect(() => {
    if (addSectionMenuSeamKey == null || !onAddSectionMenuClose) return
    const handleMouseDown = (e: MouseEvent) => {
      const menu = document.querySelector('[role="menu"]')
      if (menu?.contains(e.target as Node)) return
      // Block the event from reaching the AddSectionDivider's collapse handler
      e.stopPropagation()
      onAddSectionMenuClose()
    }
    // Delay so the opening click doesn't immediately dismiss
    const raf = requestAnimationFrame(() => {
      document.addEventListener('mousedown', handleMouseDown, true)
    })
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousedown', handleMouseDown, true)
    }
  }, [addSectionMenuSeamKey, onAddSectionMenuClose])

  // Scroll newly added section to center of viewport where carousel was
  const lastSectionCount = useRef(insertedSections.length)
  useEffect(() => {
    if (insertedSections.length <= lastSectionCount.current) {
      lastSectionCount.current = insertedSections.length
      return
    }
    lastSectionCount.current = insertedSections.length

    // Get the newest section (appended last)
    const newest = insertedSections[insertedSections.length - 1]
    if (!newest) return

    const scroller = canvasRef.current
    if (!scroller) return

    // Get the viewport center Y (approximate where carousel was)
    const scrollerRect = scroller.getBoundingClientRect()
    const viewportCenterY = scrollerRect.height / 2

    // Wait for carousel collapse (400ms) then poll for section measurement
    const scrollToIt = (attempt = 0) => {
      const el = sectionRefs.current.get(newest.id)
      if (!el) {
        if (attempt < 30) setTimeout(() => scrollToIt(attempt + 1), 100)
        return
      }
      const iframe = el.querySelector('iframe')
      let contentH = 0
      try {
        const doc = iframe?.contentDocument
        if (doc) contentH = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
      } catch {}
      if (contentH < 10 && attempt < 30) {
        setTimeout(() => scrollToIt(attempt + 1), 100)
        return
      }

      // Section center = elTop + contentH/2. We want that at viewportCenterY.
      const elTop = el.getBoundingClientRect().top - scrollerRect.top + scroller.scrollTop
      const scrollTarget = elTop + contentH / 2 - viewportCenterY
      scroller.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'auto' })

      // Re-scroll after carousel collapse finishes (layout shifts during collapse)
      setTimeout(() => {
        const elTop2 = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
        const scrollTarget2 = elTop2 + contentH / 2 - viewportCenterY
        scroller.scrollTo({ top: Math.max(0, scrollTarget2), behavior: 'smooth' })
      }, 500)
    }
    scrollToIt()
  }, [insertedSections])

  // ESC cancels FLIP animation

  const [isBlockHovered, setIsBlockHovered] = useState(false)
  const codeBlockInnerRef = useRef<HTMLDivElement>(null)
  const heroMaskRef = useHeroMaskMorph()
  const [blockTransform, setBlockTransform] = useState<string | null>(null)
  const [codeBlockResolved, setCodeBlockResolved] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const naturalOriginRef = useRef<{ x: number; y: number } | null>(null)
  const [canvasWidth, setCanvasWidth] = useState(window.innerWidth)

  const [anyBlockDragging, setAnyBlockDragging] = useState(false)
  const handleDragStateChange = useCallback((dragging: boolean) => {
    setAnyBlockDragging(dragging)
  }, [])


  // Track canvas width for FE grid row height calculations
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setCanvasWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Section heights based on FE grid rows
  const HERO_ROWS = 15
  const SPLIT_ROWS = 20
  const heroHeight = feRowsHeight(HERO_ROWS, canvasWidth)
  const splitHeight = feRowsHeight(SPLIT_ROWS, canvasWidth)
  const BLOCK_H = feSnapHeight(BLOCK_H_BASE, canvasWidth)

  // Resolve code block position for drag
  const codeBlockDraggedPos = blockPositions['hero-code']
  useEffect(() => {
    const el = blockRef.current
    if (!el) return
    const update = () => {
      setCodeBlockResolved({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [canvasWidth, heroHeight, BLOCK_H, codeBlockDraggedPos])

  const codeBlockDraggable = !focusedCanvas && !isPanelOpen && codeBlockResolved !== null && canvasWidth > 0

  const handleCodeBlockDrop = useCallback((left: number, top: number) => {
    setBlockPos('hero-code', left, top)
  }, [setBlockPos])

  const {
    isDragging: isCodeDragging,
    naturalOffset: codeNaturalOffset,
    snappedPosition: codeSnappedPos,
    isSettling: isCodeSettling,
    dragHandleProps: codeDragProps,
  } = useBlockDrag({
    initialLeft: codeBlockResolved?.left ?? 0,
    initialTop: codeBlockResolved?.top ?? 0,
    width: codeBlockResolved?.width ?? 0,
    height: codeBlockResolved?.height ?? 0,
    containerWidth: canvasWidth,
    sectionHeight: heroHeight,
    enabled: codeBlockDraggable,
    onDrop: handleCodeBlockDrop,
  })

  // Notify drag state for code block
  const prevCodeDragging = useRef(false)
  useEffect(() => {
    if (isCodeDragging !== prevCodeDragging.current) {
      prevCodeDragging.current = isCodeDragging
      handleDragStateChange(isCodeDragging)
    }
  }, [isCodeDragging, handleDragStateChange])

  // Capture the block's natural grid-position origin once on first focus
  // so we can compute deltas without clearing the transform each time.
  useEffect(() => {
    if (!focusedCanvas) {
      naturalOriginRef.current = null
    }
  }, [focusedCanvas])

  // Reset scroll & compute FLIP transform when entering/leaving focused mode
  useEffect(() => {
    if (!blockRef.current || !canvasRef.current) return

    if (focusedCanvas && snappedSide) {
      // Reset scroll so block origin is predictable
      canvasRef.current.scrollTop = 0

      const block = blockRef.current
      const canvasRect = canvasRef.current.getBoundingClientRect()
      let raf1 = 0

      const computeTarget = () => {
        const PANEL_SIZE = editorPanelWidth + 22 // panel width + margins
        let availableLeft: number
        let availableWidth: number

        if (snappedSide === 'left') {
          availableLeft = PANEL_SIZE - canvasRect.left
          availableWidth = canvasRect.width - PANEL_SIZE
        } else {
          availableLeft = 0
          availableWidth = canvasRect.width - PANEL_SIZE
        }

        return {
          x: canvasRect.left + availableLeft + availableWidth / 2,
          y: canvasRect.top + canvasRect.height / 2,
        }
      }

      if (naturalOriginRef.current) {
        // Already focused — switching sides. Animate directly to new center.
        const origin = naturalOriginRef.current
        const target = computeTarget()
        const deltaX = target.x - origin.x
        const deltaY = target.y - origin.y
        setBlockTransform(`translate3d(${deltaX}px, ${deltaY}px, 0) scale(1.12)`)
      } else {
        // First focus — measure natural position, then animate
        block.style.transition = 'none'
        block.style.transform = ''

        const ids = { raf2: 0 }
        raf1 = requestAnimationFrame(() => {
          const blockRect = block.getBoundingClientRect()
          const origin = {
            x: blockRect.left + blockRect.width / 2,
            y: blockRect.top + blockRect.height / 2,
          }
          naturalOriginRef.current = origin

          const target = computeTarget()
          const deltaX = target.x - origin.x
          const deltaY = target.y - origin.y

          ids.raf2 = requestAnimationFrame(() => {
            block.style.transition = ''
            setBlockTransform(`translate3d(${deltaX}px, ${deltaY}px, 0) scale(1.12)`)
          })
        })

        return () => {
          cancelAnimationFrame(raf1)
          cancelAnimationFrame(ids.raf2)
        }
      }
    } else {
      setBlockTransform(null)
    }
  }, [focusedCanvas, snappedSide, editorPanelWidth, blockRef])

  // Per-seam "is generating" flag — once a prompt is submitted at this
  // seam, we want the seam to revert to its native split-the-sections
  // behavior (gray scrim, drop shadows, sections push apart). Initial
  // chat trigger and idle state stay as a floating overlay over the seam.
  //
  // `clarifyingState?.seamKey === key` keeps the gap open through the
  // questionnaire window — evaluator returned clarifying-questions, no
  // `activeSeamKey` yet because generate() hasn't fired. The gap stays
  // CLOSED during the evaluator's network call itself; only when we
  // have content (questions or ideas) does it split-open.
  const isGenAt = (key: string) =>
    keepOpenSeamKey === key ||
    clarifyingState?.seamKey === key ||
    (activeSeamKey === key && (isGenerating || ideas.length > 0 || ideaError != null))

  // Variants source for the carousel. During an active generation this is
  // the live `ideas[]` array; on Ask Follow Up re-entry (after Add to Page
  // cleared `ideas`), it's the snapshot archived at commit time. Used by
  // both the position list below and the active-idea lookup so Prev/Next
  // remains functional on the re-entry path.
  const activeVariantsForCarousel = previewState?.injectedVariants ?? ideas

  // Sorted, defined positions of the current ideas. Used by Prev/Next so
  // navigation follows the intended variant order (1 → 2 → 3) regardless of
  // the order ideas streamed into state.
  const sortedIdeaPositions = activeVariantsForCarousel
    .map(i => i.position)
    .filter((p): p is number => p !== undefined)
    .sort((a, b) => a - b)

  // While Preview Mode is active, disable pointer-events on every existing
  // section wrapper (hero, split, inserted sections, divider 0) so the user
  // can't accidentally click into surrounding sections — only the preview
  // iframe + bottom chrome are interactive. The preview iframe lives inside
  // [data-divider="1"] (no [data-section-id] of its own), and the bottom
  // chrome / comment modal / pins are portaled to <body>, so they're outside
  // the disabled tree.
  useEffect(() => {
    if (previewState && !previewState.exiting) {
      document.body.setAttribute('data-preview-active', 'true')
    } else {
      document.body.removeAttribute('data-preview-active')
    }
    return () => {
      document.body.removeAttribute('data-preview-active')
    }
  }, [previewState])

  // Reset measured height when leaving preview entirely so the next entry
  // doesn't briefly inherit the previous section's height. On Prev/Next we
  // intentionally keep the previous height — the new section's measurement
  // will land within a frame or two and the gap transitions to it smoothly,
  // which feels nicer than collapsing to a placeholder mid-swap.
  useEffect(() => {
    if (!previewState) setPreviewMeasuredHeight(0)
  }, [previewState, setPreviewMeasuredHeight])

  // Scroll the canvas so the preview slot's top is near the viewport top with
  // a sliver of the previous section visible above. Mirrors the post-commit
  // scrollToCenter pattern but anchors at the start of the preview rather
  // than its center, since the user wants to read the previewed section
  // top-down.
  const previewScrollFiredRef = useRef<string | null>(null)
  useEffect(() => {
    if (!previewState || previewState.exiting) {
      previewScrollFiredRef.current = null
      return
    }
    const key = `${previewState.seamKey}:${previewState.position}`
    if (previewScrollFiredRef.current === key) return
    previewScrollFiredRef.current = key
    const wrapper = dividerWrapperRefs.current.get(previewState.seamKey) ?? null
    const scroller = canvasRef.current
    if (!wrapper || !scroller) return
    // Defer to allow the gap-div height transition + morph to begin.
    const t = window.setTimeout(() => {
      const wr = wrapper.getBoundingClientRect()
      const sr = scroller.getBoundingClientRect()
      const elTop = wr.top - sr.top + scroller.scrollTop
      // 80px sliver above for context.
      scroller.scrollTo({ top: Math.max(0, elTop - 80), behavior: 'smooth' })
    }, 60)
    return () => window.clearTimeout(t)
  }, [previewState])

  // Esc while previewing = full dismiss (gap collapses to 0). The top-level
  // App Esc handler also dismisses ideas; we null previewState immediately
  // so the gap height drops out of the previewGapHeight branch and the
  // existing height transition collapses it. (All Variants — distinct UX —
  // still routes through the reverse morph.)
  useEffect(() => {
    if (!previewState) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return
      setPreviewState(null)
      setPreviewMeasuredHeight(0)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previewState, setPreviewState, setPreviewMeasuredHeight])

  // Safety net: if anything else clears `ideas` while a preview is open
  // (Esc was the path that exposed this, but other dismiss paths could
  // hit it too), the previewed idea no longer exists → PreviewMode would
  // unmount before its reverse morph could fire onExitComplete, leaving
  // previewState non-null and the gap stuck at preview height. Catch
  // that case and collapse cleanly.
  useEffect(() => {
    if (previewState && ideas.length === 0 && !previewState.injectedIdea) {
      setPreviewState(null)
      setPreviewMeasuredHeight(0)
    }
  }, [ideas.length, previewState, setPreviewState, setPreviewMeasuredHeight])

  // ── Preview Mode helpers ──────────────────────────────────────────────────
  // Placeholder height while the preview iframe is loading and hasn't yet
  // reported its measured content height. Once measured, the gap matches
  // the section's natural height for a flush, gap-free layout.
  const PREVIEW_PLACEHOLDER_HEIGHT = 600
  const isPreviewingAt = (seamKey: string) =>
    previewState !== null && previewState.seamKey === seamKey
  // Active idea for the preview. Look in the carousel source first so
  // Prev/Next on the Ask Follow Up re-entry path lands on the archived
  // variant at that position; fall back to the injectedIdea (the committed
  // section's current content) when the carousel doesn't have a match;
  // finally fall back to the live ideas array (initial generation path).
  const previewIdeaForActive = previewState
    ? (
        activeVariantsForCarousel.find(i => i.position === previewState.position) ??
        previewState.injectedIdea ??
        null
      )
    : null
  const previewGapHeight = previewMeasuredHeight > 0
    ? previewMeasuredHeight
    : PREVIEW_PLACEHOLDER_HEIGHT
  // Gap target during preview. When exiting, immediately collapse to the
  // carousel size (350) so the section below starts moving up in PARALLEL
  // with the reverse morph — not after it. The PreviewMode overlay holds
  // its own size during exit (see its outer container) so the morph
  // doesn't get squeezed by the shrinking gap.
  const previewModeGapTarget = previewState && previewState.exiting
    ? 350
    : previewGapHeight

  // Commit the previewed (or directly-tapped) idea to the page. Runs the
  // existing scroll-to-section animation so the user lands at section top
  // with a sliver of context above. Same UX as committing today; lifted out
  // so both the legacy direct-tap path and the Preview Mode "Add to Page"
  // button reuse it.
  const commitIdeaToPage = (idea: import('./hooks/useIdeaGeneration').IdeaItem, seamKey: string) => {
    if (!idea.htmlContent) return
    // If this idea was wrapped from an existing committed section (the
    // Ask Follow Up path stamps idea.id with the section's id), update
    // that section in place rather than inserting a duplicate.
    //
    // previewState.injectedIdea.id is the canonical "target section" id for
    // the Ask Follow Up path. We prefer it over idea.id because
    // previewIdeaForActive resolves through activeVariantsForCarousel first,
    // and those archived variants carry their ORIGINAL pipeline ids — NOT
    // section.id. Without this preference, an Ask Follow Up → Add to Page
    // would fail the existing-section lookup and append a duplicate.
    const targetSectionId = previewState?.injectedIdea?.id ?? idea.id
    const existing = targetSectionId ? insertedSections.find(s => s.id === targetSectionId) : null
    if (existing) {
      const canonical = canonicalizeImageUrls(idea.htmlContent)
      const sanitized = sanitizeSectionBackground(canonical, existing.id)
      const parsedTheme = parseSectionTheme(sanitized)
      const themeId = parsedTheme ?? sectionThemeIds[existing.id] ?? assignDefaultTheme(0)
      const html = ensureSectionThemeAttr(sanitized, themeId)
      _setInsertedSections(prev => prev.map(s =>
        s.id === existing.id
          ? { ...s, html, providedSchema: idea.schema, schemaValues: {}, title: truncateTitle(idea.title || s.title) }
          : s
      ))
      // If the follow-up produced fresh variants, refresh the archive so
      // a future Ask Follow Up shows the new set. When ideas[] is empty
      // (the typical Ask Follow Up path without re-generation), the
      // archive helper no-ops and the prior snapshot is preserved.
      onArchiveVariants?.(existing.id, ideas, idea.position ?? 0)
      onDismissIdeas(seamKey)
      return
    }
    const sid = `idea-${Date.now()}`
    const title = truncateTitle(idea.title || 'Section')
    const wrapper = dividerWrapperRefs.current.get(seamKey) ?? null
    const scroller = canvasRef.current
    let carouselViewportCenterY = 0
    if (wrapper && scroller) {
      const wr = wrapper.getBoundingClientRect()
      const sr = scroller.getBoundingClientRect()
      carouselViewportCenterY = wr.top + wr.height / 2 - sr.top
    }
    onInsertSection(sid, idea.htmlContent!, title, seamKey, idea.schema)
    // Snapshot the original variants under the new section's id so a later
    // Ask Follow Up re-entry can hydrate the carousel.
    onArchiveVariants?.(sid, ideas, idea.position ?? 0)
    onDismissIdeas(seamKey)
    onIdeaTransform?.(idea.htmlContent!, title, sid)
    // Post-insert state is intentionally idle: no chat pill, no chips,
    // no blur scrim at either new seam. The original seam (which had
    // the GSD in `open-followup` after generation) is gone topologically;
    // its key is dropped from `chatOpenKeys` so nothing remains visually
    // engaged. Both new flanking seams mount in their default closed
    // state and reveal the orb on hover-proximity like any idle seam.
    setChatOpenKeys(prev => {
      if (!prev.has(seamKey)) return prev
      const next = new Set(prev)
      next.delete(seamKey)
      return next
    })
    const scrollToCenter = (attempt = 0) => {
      const el = sectionRefs.current.get(sid)
      if (!el || !scroller) {
        if (attempt < 30) setTimeout(() => scrollToCenter(attempt + 1), 100)
        return
      }
      const iframe = el.querySelector('iframe')
      let contentH = 0
      try {
        const doc = iframe?.contentDocument
        if (doc) contentH = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
      } catch {}
      if (contentH < 10 && attempt < 30) {
        setTimeout(() => scrollToCenter(attempt + 1), 100)
        return
      }
      const elTop = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      const sectionCenterOffset = contentH / 2
      const scrollTarget = elTop + sectionCenterOffset - carouselViewportCenterY
      scroller.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'smooth' })
    }
    scrollToCenter()
  }

  // Compose the LLM refinement prompt for in-place regen. The model is
  // given the existing HTML + schema as the baseline and instructed to
  // re-emit them with ONLY the commented changes applied — everything
  // else stays byte-identical. Without the existing HTML as context the
  // model has nothing to "preserve" and regenerates from scratch
  // (different layout, different copy, different palette), which is
  // exactly what users don't want when they're iterating on a chosen
  // variant. Free-text follow-ups can still request broader changes,
  // but only when explicit.
  const composeRefinementPrompt = (
    idea: import('./hooks/useIdeaGeneration').IdeaItem,
    annotations: Annotation[],
    followUp: string,
  ): string => {
    const lines: string[] = []
    lines.push(`Refine the existing "${idea.title ?? 'section'}" section in place.`)
    lines.push('')
    lines.push('CRITICAL — preserve the section as-is:')
    lines.push('1. Use the EXISTING HTML below as the baseline. Re-emit it nearly verbatim.')
    lines.push('2. Layout, structure, typography, color palette, spacing, imagery, animations, scripts, and interactive behavior MUST remain identical.')
    lines.push('3. Apply ONLY the changes explicitly requested below (annotations + the follow-up note, if any).')
    lines.push('4. Re-emit the schema with the same field names, types, bindings, and tab assignments. Update only values referenced by the requested changes.')
    lines.push('5. Do NOT redesign, restyle, restructure, swap copy, or substitute imagery beyond the requested changes — even if you think a different choice would be "better".')
    lines.push('')
    if (idea.htmlContent) {
      lines.push('EXISTING HTML (the baseline — preserve verbatim except where the requested changes apply):')
      lines.push('```html')
      lines.push(idea.htmlContent)
      lines.push('```')
      lines.push('')
    }
    if (idea.schema) {
      lines.push('EXISTING SCHEMA (preserve fields, types, bindings, tabs):')
      lines.push('```json')
      lines.push(JSON.stringify(idea.schema))
      lines.push('```')
      lines.push('')
    }
    if (annotations.length > 0) {
      lines.push('Requested changes — element-specific comments. Apply ONLY these to the listed elements:')
      for (const a of annotations) {
        const schemaSuffix = a.target.schemaField ? ` (schema field: ${a.target.schemaField})` : ''
        lines.push(`- <${a.target.tagName}>${schemaSuffix} "${a.target.label}": ${a.comment}`)
      }
      lines.push('')
    }
    if (followUp) {
      lines.push(`Additional follow-up note (apply only if it explicitly requests a change; do NOT use it as license to redesign unrelated parts of the section): ${followUp}`)
    }
    if (annotations.length === 0 && !followUp) {
      lines.push('No specific changes requested — re-emit the section unchanged.')
    }
    return lines.join('\n')
  }
  const floatWrapStyle = (split: boolean): CSSProperties => split
    ? { position: 'relative' as const }
    : { position: 'relative' as const, height: 0, overflow: 'visible' as const, zIndex: 50 }
  const floatInnerStyle = (split: boolean): CSSProperties | undefined => split
    ? undefined
    : { position: 'absolute' as const, left: 0, right: 0, top: 0, transform: 'translateY(-50%)' }

  // Dissolve style for elements that should fade out
  const dissolveStyle: CSSProperties = {
    opacity: focusedCanvas ? 0 : 1,
    pointerEvents: focusedCanvas ? 'none' : undefined,
    transition: 'opacity 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
  }

  const buildGenerationContent = (seamKey: string, carouselNode: React.ReactNode) => {
    // Only render the cycling status row for the seam that's actually
    // active (generating OR running a slot retry) — otherwise idle seams
    // would also show the string. After completion the row dissolves.
    // Retry is gated on retryingPositions.size > 0 since retryPosition
    // deliberately doesn't flip isGenerating (so other failed slots in
    // the carousel don't get falsely re-rendered as SkeletonCards).
    const isThisSeamActive = activeSeamKey === seamKey && (isGenerating || retryingPositions.size > 0)
    const phaseForThisSeam = isThisSeamActive ? pipelineStatus.phase : 'idle'
    const showStatus = isThisSeamActive && pipelineStatus.phase !== 'idle' && pipelineStatus.phase !== 'complete' && pipelineStatus.phase !== 'error'
    const isRaquelSingle = activePageId === 'raquel'

    // Raquel single-output: the shimmer is the loader, the loader is
    // the scrim. The IdeaCarousel must fill the ENTIRE gap (not just
    // the flex:1 slot above the status row) so FullGapShimmer's
    // `position: absolute; inset: 0` actually paints edge-to-edge.
    // The ThinkingStatusRow is overlaid on top — same vertical anchor
    // as the prior flex layout (bottom-anchored, ~52px above the seam),
    // transparent bg so the shimmer reads through it as one continuous
    // surface. Other pages keep the existing flex column where the
    // status row carves its own bottom band.
    if (isRaquelSingle) {
      return (
        <div style={{ position: 'relative', height: '100%' }}>
          {/* IdeaCarousel fills the full gap — its root is already
              `width/height: 100%`, so positioning the wrapper at
              `inset: 0` makes FullGapShimmer's `inset: 0` resolve to
              the gap div's bounds. */}
          <div style={{ position: 'absolute', inset: 0 }}>
            {carouselNode}
          </div>
          {/* Overlaid status row. Bottom-anchored so its visual center
              tracks the same band the flex layout produced; transparent
              bg lets the shimmer surface read through. zIndex 12 sits
              above the carousel (10) and the inner shadow (11) so the
              copy is the topmost element. pointer-events:none keeps the
              row from intercepting clicks meant for the carousel/card. */}
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'transparent',
            pointerEvents: 'none',
            zIndex: 12,
          }}>
            <ThinkingStatusRow
              phase={phaseForThisSeam}
              briefCount={pipelineStatus.briefCount}
              completedPositions={completedPositions}
              visible={showStatus}
              singleOutput={true}
            />
          </div>
          {/* Inner shadow overlay (same Figma `inset 0 4px 27.1px
              rgba(0,0,0,0.11)` as the multi-variant path). pointer-events
              none so it never blocks clicks. */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              boxShadow: 'inset 0 4px 27.1px 0 rgba(0,0,0,0.11)',
              zIndex: 11,
            }}
          />
        </div>
      )
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
        <div style={{ flex: 1, minHeight: 0 }}>
          {carouselNode}
        </div>
        {/* Status row container — padding-bottom 52 puts the row's center at
            column-y ≈ 287 in a 350px column. With ~214-tall cards centered
            in the resulting 276px carousel (cards bottom ≈ 245) and the
            orb's top edge at y = 350-21 = 329, the equidistant midpoint is
            (245+329)/2 = 287. The row lands on the midpoint exactly.
            Tunable: if generationHeight changes, recompute as
              padding-bottom = (52 / 350) * newHeight
            then verify with: row_center = (cards_bottom + orb_top) / 2.
            BG color defaults to #fdf6f6 (Figma node 30:3587's warm-pink
            scrim) but reads --scrim-bg from body, letting the active site
            theme tint it (River → pale sage). */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 0 52px',
          flexShrink: 0,
          background: 'var(--scrim-bg, #fdf6f6)',
        }}>
          <ThinkingStatusRow
            phase={phaseForThisSeam}
            briefCount={pipelineStatus.briefCount}
            completedPositions={completedPositions}
            visible={showStatus}
            singleOutput={false}
          />
        </div>
        {/* Inner shadow overlay — Figma node 30:3587's last child (an
            `inset 0 4px 27.1px rgba(0,0,0,0.11)` overlay covering the whole
            scrim). Lives at the END of the column so it paints on top of
            both carousel and status row backgrounds. pointer-events:none so
            it never intercepts clicks. */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            boxShadow: 'inset 0 4px 27.1px 0 rgba(0,0,0,0.11)',
            zIndex: 11,
          }}
        />
      </div>
    )
  }

  // ── Auto-enter PreviewMode on single-variant completion ────────────────
  // Raquel runs a 1-variant pipeline (pageSpectrumPositions.length === 1).
  // Skipping the carousel landing state and going straight into Preview
  // Mode mirrors the demo intent: the user only ever sees ONE variant, and
  // an interim carousel pick would feel redundant. Gated tightly so other
  // pages (3-variant) keep the user-click flow.
  //
  // Synthesizes:
  //   - cardRect from the seam wrapper's rect (no real card was rendered
  //     because the full-gap shimmer replaced the grid). Close-enough for
  //     the entry animation — the iframe takes over once it mounts.
  //   - pillStartRect from `.chat-glow-wrap` (same selector the
  //     onSelectIdea path uses).
  useEffect(() => {
    if (!shouldAutoEnterPreview(activePageId, ideas, completedPositions)) return
    if (previewState) return
    if (!activeSeamKey) return
    const completedIdea = ideas.find(i => !i._partial && i.position !== undefined && i.htmlContent)
    if (!completedIdea || completedIdea.position === undefined) return
    const wrapperRect = dividerWrapperRefs.current.get(activeSeamKey)?.getBoundingClientRect() ?? null
    const cardRect = wrapperRect
      ? {
          top: wrapperRect.top + 40,
          left: wrapperRect.left + wrapperRect.width * 0.33,
          width: wrapperRect.width * 0.33,
          height: 270,
        }
      : { top: window.innerHeight / 2 - 135, left: window.innerWidth * 0.33, width: window.innerWidth * 0.33, height: 270 }
    const pillEl = document.querySelector<HTMLElement>('.chat-glow-wrap')
    const pr = pillEl?.getBoundingClientRect() ?? null
    const pillStartRect = pr
      ? { top: pr.top, left: pr.left, width: pr.width, height: pr.height }
      : null
    setPreviewState({
      seamKey: activeSeamKey,
      position: completedIdea.position,
      annotations: [],
      cardRect,
      pillStartRect,
      exiting: false,
    })
  }, [activePageId, ideas, completedPositions, activeSeamKey, previewState, setPreviewState])

  // ── Divider seam helper ──────────────────────────────────────────────────
  // Constructs the props + closure-rich child nodes (inserted sections,
  // carousel / preview) for a single seam and renders <SeamRail />. The
  // chrome (wrapper, seam line, gap container, GSD mount, AddSection
  // menu) lives in src/components/SeamRail/. Identified by `seamKey`
  // (composite `${pageId}::${above}::${below}`) — see SeamRail's header
  // doc + GENERATE_SECTION_DIVIDER.md G16 for the FK invariant.
  // The anchor is sourced from `seamAnchors` (per-seam React state
  // populated by the single measurement effect that subscribes to
  // discoveredSeams + insertedSections). When this seam is the live
  // anchor target, SeamRail's GSD reads `--gsd-active-anchor-*` for
  // sub-frame freshness through scroll + gap-expand animation.
  const renderDividerSeam = (seamKey: string) => {
    const splitMode = isGenAt(seamKey)
    const isActive = activeSeamKey === seamKey
    const isClarifyingHere = clarifyingState?.seamKey === seamKey
    // Raquel single-output flow: while generating at this seam, force
    // the chat pill into its collapsed/thinking pose. The full-gap
    // shimmer + ThinkingStatusRow carry the loader narrative; an open
    // chat pill on top of an edge-to-edge shimmer reads as competing
    // affordance. Other pages keep the pill open during streaming.
    //
    // During the clarifying questionnaire the chat is conceptually open
    // (user can still type "Craft something else" to abandon the
    // questionnaire) regardless of whether GSD's internal chatOpenKeys
    // currently reflects that — the open/collapsed/thinking handoff
    // through the eval window briefly removes the seamKey from
    // chatOpenKeys. OR'ing `isClarifyingHere` keeps the surrounding
    // chrome (FloatingBlurScrim) coherent through that transition.
    const chatOpen = (
      activePageId === 'raquel' && isActive && isGenerating
    )
      ? false
      : (chatOpenKeys.has(seamKey) || isClarifyingHere)
    const isLiveAnchor = liveAnchorKey === seamKey
    const previewing = isPreviewingAt(seamKey)
    const anchor = seamAnchors.get(seamKey) ?? null

    // InsertedSections are now rendered inline within the parent's section
    // iteration loop (RIVER_SECTIONS) — they're first-class topology
    // participants between two seams, not children of a single seam.
    // SeamRail's `insertedSectionsNode` slot is vestigial; pass null.
    const insertedSectionsNode: React.ReactNode = null

    const splitModeNode = splitMode
      ? keepOpenSeamKey === seamKey
        ? <KeepOpenPlaceholder />
        : isClarifyingHere
          ? <ClarifyingQuestions
              questions={clarifyingState!.questions}
              onComplete={onClarifyingComplete}
              onCancel={onClarifyingCancel}
            />
          : buildGenerationContent(seamKey, <IdeaCarousel
              palette={palette}
              buttonPack={buttonPack}
              ideas={ideas}
              isGenerating={isGenerating}
              error={ideaError}
              isExiting={isCarouselExiting && isActive}
              onDismiss={() => onCarouselExitComplete?.()}
              failedPositions={failedPositions}
              retryingPositions={retryingPositions}
              onRetryPosition={retryPosition}
              expectedPositions={pageSpectrumPositions}
              onSelectIdea={(idea, cardRect) => {
                if (!idea.htmlContent || idea.position === undefined) return
                const pillEl = document.querySelector<HTMLElement>('.chat-glow-wrap')
                const pr = pillEl?.getBoundingClientRect() ?? null
                const pillStartRect = pr
                  ? { top: pr.top, left: pr.left, width: pr.width, height: pr.height }
                  : null
                setPreviewState({
                  seamKey,
                  position: idea.position,
                  annotations: [],
                  cardRect: { top: cardRect.top, left: cardRect.left, width: cardRect.width, height: cardRect.height },
                  pillStartRect,
                  exiting: false,
                })
              }}
            />)
      : null

    const previewNode = previewing && previewIdeaForActive
      ? (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: previewGapHeight,
            zIndex: 20,
          }}>
            <PreviewMode
              idea={previewIdeaForActive}
              position={previewState!.position}
              totalVariants={activeVariantsForCarousel.length}
              palette={palette}
              buttonPack={buttonPack}
              isRegenerating={previewIdeaForActive?._partial === true}
              annotations={previewState!.annotations}
              cardRect={previewState!.cardRect}
              pillStartRect={previewState!.pillStartRect}
              exiting={previewState!.exiting}
              hideAllVariants={!!previewState!.injectedIdea}
              hideLeftCluster={activePageId === 'raquel'}
              onExitComplete={() => setPreviewState(null)}
              onHeightChange={setPreviewMeasuredHeight}
              onAnnotationsChange={(annotations) =>
                setPreviewState(prev => prev ? { ...prev, annotations } : prev)
              }
              onAllVariants={() => setPreviewState(prev => prev ? { ...prev, exiting: true } : prev)}
              onPrev={() => {
                if (sortedIdeaPositions.length < 2) return
                const i = sortedIdeaPositions.indexOf(previewState!.position)
                if (i === -1) return
                const prevPos = sortedIdeaPositions[(i - 1 + sortedIdeaPositions.length) % sortedIdeaPositions.length]
                setGapSnapMode(true)
                setPreviewState(prev => prev ? { ...prev, position: prevPos, annotations: [] } : prev)
              }}
              onNext={() => {
                if (sortedIdeaPositions.length < 2) return
                const i = sortedIdeaPositions.indexOf(previewState!.position)
                if (i === -1) return
                const nextPos = sortedIdeaPositions[(i + 1) % sortedIdeaPositions.length]
                setGapSnapMode(true)
                setPreviewState(prev => prev ? { ...prev, position: nextPos, annotations: [] } : prev)
              }}
              onAddToPage={() => {
                const idea = previewIdeaForActive
                setPreviewState(null)
                if (idea) commitIdeaToPage(idea, seamKey)
              }}
              onRegenerate={(followUp) => {
                if (!previewIdeaForActive) return
                const composed = composeRefinementPrompt(
                  previewIdeaForActive,
                  previewState!.annotations,
                  followUp,
                )
                regenerateIdeaInPlace(previewState!.position, seamKey, composed).then(() => {
                  setPreviewState(prev => prev ? { ...prev, annotations: [] } : prev)
                })
              }}
            />
          </div>
        )
      : null

    const gapContentNode = (
      <>
        {splitModeNode}
        {previewNode}
      </>
    )

    const setWrapperRef = (el: HTMLDivElement | null) => {
      if (el) dividerWrapperRefs.current.set(seamKey, el)
      else dividerWrapperRefs.current.delete(seamKey)
    }

    return (
      <SeamRail
        seamKey={seamKey}
        anchor={anchor}
        anchorVarPrefix={isLiveAnchor ? 'gsd-active' : undefined}
        isActive={isActive}
        splitMode={splitMode}
        chatOpen={chatOpen}
        isPreviewing={previewing}
        // `generating` covers three windows so the orb holds thinking pose:
        //   (1) the pre-flight evaluator is running (gap stays closed —
        //       isClarifyingHere is false, splitMode is false, so the
        //       collapse-to-seam covers the latency),
        //   (2) the user is in the clarifying questionnaire,
        //   (3) actual idea generation is in flight.
        generating={evaluatingSeamKey === seamKey || isClarifyingHere || (isActive && isGenerating)}
        // `phase` drives the GSD's thinking → reopening transition (fires on
        // `complete`). During eval + clarify we hold at `preflight` so the
        // orb stays in thinking pose.
        phase={(evaluatingSeamKey === seamKey || isClarifyingHere)
          ? 'preflight'
          : (isActive ? pipelineStatus.phase : 'idle')}
        // Once the sections have split open and the action has moved into
        // the gap (questions or thumbnails), free the orb to become a
        // chat affordance again. On non-Raquel pages it stays true through
        // generation so the chat is available for "Craft something else".
        //
        // Raquel single-output deliberately omits the (isGenerating ||
        // ideas.length > 0) clause — the user wants the orb in thinking
        // pose centered on the seam during generation, with no competing
        // chat affordance against the edge-to-edge shimmer. The pill
        // still opens during clarifying (via isClarifyingHere) so the
        // user can refine; once gen begins it collapses back via
        // `requestCollapse` below.
        requestFollowupReopen={
          isClarifyingHere ||
          (activePageId !== 'raquel' && isActive && (isGenerating || ideas.length > 0))
        }
        followupPlaceholder="Craft something else"
        // Raquel-only: when the questionnaire ends and generation begins,
        // force the pill from open-followup → collapsing → thinking.
        // Without this, the natural rising-edge of `generating` is never
        // observed (it stayed true through the clarifying window), so
        // GSD wouldn't otherwise transition out of open-followup.
        requestCollapse={
          activePageId === 'raquel' && isActive && isGenerating && !isClarifyingHere
        }
        // Clicks on answer rows during clarifying questions count as
        // "outside the pill" and would otherwise dismiss the chat. Pin
        // it open while the questionnaire is mounted.
        suppressDismiss={isClarifyingHere}
        nearSeam={nearSeamKeys.has(seamKey)}
        dissolveStyle={dissolveStyle}
        previewModeGapTarget={previewModeGapTarget}
        // Clarifying questionnaire needs more vertical room (counter, up
        // to 3 options, the always-rendered freeform input, plus chat-pill
        // clearance). 350 was sized for the IdeaCarousel grid; with the
        // questionnaire's pill-clearance padding + worst-case 4-row content
        // the gap would clip the top edge. Bump to 460 when this seam is
        // hosting the questionnaire so the content sits centered with the
        // chat pill at the seam (bottom of gap).
        splitModeHeight={isClarifyingHere ? 460 : 350}
        gapSnapMode={gapSnapMode}
        insertedSectionsNode={insertedSectionsNode}
        gapContentNode={gapContentNode}
        blurScrim={<FloatingBlurScrim visible={chatOpen && !isActive} anchorY={anchor?.y ?? null} />}
        suggestionRow={
          <FloatingSuggestionRow
            visible={chatOpen && !isActive && evaluatingSeamKey !== seamKey && !isClarifyingHere}
            anchorY={anchor?.y ?? null}
          />
        }
        setWrapperRef={setWrapperRef}
        onPromptSubmit={(prompt) => onPromptSubmit(prompt, seamKey)}
        onAddSectionClick={(e) => onAddSectionClick?.(e, seamKey)}
        onChatOpenChange={(open) => setSeamChatOpen(seamKey, open)}
        attachMenuItems={addSectionMenuSeamKey === seamKey ? addSectionMenuItems : undefined}
        showAddSectionMenu={addSectionMenuSeamKey === seamKey}
        addSectionMenuAnchorX={addSectionMenuAnchorX}
        addSectionMenuAnchorY={addSectionMenuAnchorY}
        isAddSectionMenuExiting={isAddSectionMenuExiting}
        addSectionMenuItems={addSectionMenuItems}
        onAddSectionMenuClose={onAddSectionMenuClose}
      />
    )
  }

  // Canonical River homepage section list — fed into `renderSeamedSections`
  // below. Each entry's render closure receives `disabled` from the helper
  // and threads in `onSectionPicked` + `onNavigateToPdp` from SiteCanvas
  // closure (only RiverPrograms reads the latter today; the rest accept and
  // ignore the prop so the iteration stays uniform). To add a new homepage
  // section: append a new entry — the helper handles seam mounting + topo
  // sorting against any pending insertions.
  const RIVER_HOMEPAGE_SECTIONS: ReadonlyArray<SeamedSectionEntry> = [
    { id: 'river-hero',        render: ({ disabled }) => <RiverHero        disabled={disabled} onSectionPicked={onBlockPicked} /> },
    { id: 'river-value-props', render: ({ disabled }) => <RiverValueProps  disabled={disabled} onSectionPicked={onBlockPicked} /> },
    { id: 'river-testimonial', render: ({ disabled }) => <RiverTestimonial disabled={disabled} onSectionPicked={onBlockPicked} /> },
    { id: 'river-programs',    render: ({ disabled }) => <RiverPrograms    disabled={disabled} onSectionPicked={onBlockPicked} onNavigateToPdp={onNavigateToPdp} /> },
    { id: 'river-instructor',  render: ({ disabled }) => <RiverInstructor  disabled={disabled} onSectionPicked={onBlockPicked} /> },
    { id: 'river-stories',     render: ({ disabled }) => <RiverStories     disabled={disabled} onSectionPicked={onBlockPicked} /> },
    { id: 'river-faq',         render: ({ disabled }) => <RiverFaq         disabled={disabled} onSectionPicked={onBlockPicked} /> },
    { id: 'river-offer',       render: ({ disabled }) => <RiverOffer       disabled={disabled} onSectionPicked={onBlockPicked} /> },
    { id: 'river-footer',      render: ({ disabled }) => <RiverFooter      disabled={disabled} onSectionPicked={onBlockPicked} /> },
  ]

  // Page-level helper to render a static section list (with `data-section-id`s)
  // interleaved with SeamRails. Each page (homepage, PDP, Programs) declares
  // its own SeamedSectionEntry[] and feeds it into this helper; the topo-sort
  // + iteration that used to live inline in the homepage branch (Phase 1.0)
  // is now shared across all River-family pages (Phase 1.2). Interior pages
  // share the homepage's seam-key page identifier (`pageId === 'river'`) so
  // any in-flight insertion key remains valid through page swaps; insertion
  // visibility is bounded by allIds in the topo-sort (a page's section list
  // only contains its own section IDs, so cross-page inserted-section
  // endpoints disappear from the constraint graph — see fragility note in
  // SESSION_NOTES Phase 1.2).
  //
  // Return shape is an Array<ReactNode> where the parent renders directly:
  //   <PageBg>{renderSeamedSections(MY_SECTIONS)}</PageBg>
  // (no enclosing fragment; each entry already has a stable key from either
  // the seam key or the section id).
  const renderSeamedSections = (sections: ReadonlyArray<SeamedSectionEntry>): React.ReactNode[] => {
    const orderedIds: string[] = (() => {
      const allIds = new Set<string>(sections.map(s => s.id))
      for (const s of insertedSections) allIds.add(s.id)

      // Tie-break priority: static sections in declaration order first (so a
      // skeleton with no insertions emerges exactly as written), then
      // inserted sections in insertion order. DAG edges do all the real
      // sequencing; priority only resolves ties among unconstrained nodes.
      const priority = new Map<string, number>()
      sections.forEach((s, i) => priority.set(s.id, i))
      insertedSections.forEach((s, i) => priority.set(s.id, sections.length + i))

      const adj = new Map<string, string[]>()
      const inDeg = new Map<string, number>()
      for (const id of allIds) {
        adj.set(id, [])
        inDeg.set(id, 0)
      }
      const addEdge = (from: string, to: string) => {
        if (!allIds.has(from) || !allIds.has(to)) return
        adj.get(from)!.push(to)
        inDeg.set(to, (inDeg.get(to) ?? 0) + 1)
      }
      // Static chain edges between adjacent sections.
      for (let i = 0; i < sections.length - 1; i++) {
        addEdge(sections[i].id, sections[i + 1].id)
      }
      // Insertion edges decoded from each dividerKey.
      for (const s of insertedSections) {
        const parts = s.dividerKey.split('::')
        const aboveIdRaw = parts[1]
        const belowIdRaw = parts[2]
        const aboveId = aboveIdRaw === '__top__' ? null : aboveIdRaw
        const belowId = belowIdRaw === '__bottom__' ? null : belowIdRaw
        if (aboveId !== null) addEdge(aboveId, s.id)
        if (belowId !== null) addEdge(s.id, belowId)
      }

      const ready: string[] = []
      for (const [id, d] of inDeg) if (d === 0) ready.push(id)
      const out: string[] = []
      while (ready.length) {
        ready.sort((a, b) => (priority.get(a) ?? 0) - (priority.get(b) ?? 0))
        const next = ready.shift()!
        out.push(next)
        for (const to of adj.get(next) ?? []) {
          const d = (inDeg.get(to) ?? 0) - 1
          inDeg.set(to, d)
          if (d === 0) ready.push(to)
        }
      }
      // Cycle fallback: drain remaining nodes in priority order so nothing
      // gets dropped from the page.
      if (out.length < allIds.size) {
        const remaining = [...allIds].filter(id => !out.includes(id))
        remaining.sort((a, b) => (priority.get(a) ?? 0) - (priority.get(b) ?? 0))
        out.push(...remaining)
      }
      return out
    })()

    const sectionById = new Map(sections.map(s => [s.id, s]))
    const insertedById = new Map(insertedSections.map(s => [s.id, s]))
    const commonProps = { disabled: focusedCanvas || isPanelOpen }

    const nodes: React.ReactNode[] = []
    if (orderedIds.length > 0) {
      const topSeam = buildSeamKey(pageId, null, orderedIds[0])
      nodes.push(<React.Fragment key={topSeam}>{renderDividerSeam(topSeam)}</React.Fragment>)
    }
    for (let i = 0; i < orderedIds.length; i++) {
      const id = orderedIds[i]
      const inserted = insertedById.get(id)
      if (inserted) {
        nodes.push(renderInsertedSectionInline(inserted))
      } else {
        const entry = sectionById.get(id)
        if (entry) {
          nodes.push(
            <React.Fragment key={id}>{entry.render(commonProps)}</React.Fragment>,
          )
        }
      }
      const nextId = orderedIds[i + 1] ?? null
      const belowSeam = buildSeamKey(pageId, id, nextId)
      nodes.push(<React.Fragment key={belowSeam}>{renderDividerSeam(belowSeam)}</React.Fragment>)
    }
    return nodes
  }

  // Inline helper to render a single InsertedSection — used by the new
  // section iteration loop so InsertedSections appear in their actual
  // topological position (between two seams) rather than nested inside a
  // seam wrapper's pre-content fragment.
  const renderInsertedSectionInline = (s: typeof insertedSections[number]) => {
    if (previewState?.injectedIdea?.id === s.id) return null
    const isActiveSection = s.id === activeSectionId
    // chatOpen here drives the section's edit-toolbar suppression: if EITHER
    // flanking seam's chat is open, hide the toolbar so it doesn't compete.
    // Compute via insertedSections position rather than discoveredSeams to
    // avoid coupling to mid-frame topology.
    const parts = s.dividerKey.split('::')
    const aboveId = parts[1] === '__top__' ? null : parts[1]
    const upperSeamKey = buildSeamKey(pageId, aboveId, s.id)
    const lowerSeamKey = buildSeamKey(pageId, s.id, parts[2] === '__bottom__' ? null : parts[2])
    const flankingChatOpen =
      chatOpenKeys.has(upperSeamKey) || chatOpenKeys.has(lowerSeamKey)
    return (
      <InsertedSection
        key={s.id}
        sectionId={s.id}
        html={s.html}
        activeSectionId={activeSectionId}
        schema={isActiveSection ? activeSectionSchema : null}
        schemaValues={isActiveSection ? activeSectionSchemaValues : undefined}
        containerStyles={isActiveSection ? containerStylesProp : undefined}
        wrapperRef={(el) => sectionRefs.current.set(s.id, el)}
        onVisibilityChange={onSectionVisibility}
        onSelect={onSectionSelect}
        onAskFollowUp={onSectionAskFollowUp}
        onRemove={onSectionRemove}
        isPanelOpen={isPanelOpen}
        chatOpen={flankingChatOpen}
        palette={palette}
        buttonPack={buttonPack}
        themeBg={sectionThemeBgs[s.id]}
        sectionThemeId={sectionThemeIds[s.id]}
      />
    )
  }

  // Seam-scoped preview-mode pointer-events carve-out. The static
  // stylesheet below disables pointer-events on every [data-section-id]
  // wrapper while previewing; this dynamic rule re-enables them inside
  // the seam wrapper that's actually hosting the preview — keyed off
  // `activeSeamKey`, which equals `previewState.seamKey` whenever a
  // preview is mounted (preview is reached from the carousel of the
  // active generation, so the two stay aligned). Fixes the latent bug
  // where preview at any non-seam-1 seam was broken because the prior
  // hardcoded `[data-divider="1"]` carve-out never matched.
  const previewCarveOutKey = activeSeamKey ?? '__no-active-seam__'
  const previewSeamCss = `
    body[data-preview-active="true"] [data-divider="${previewCarveOutKey}"],
    body[data-preview-active="true"] [data-divider="${previewCarveOutKey}"] * {
      pointer-events: auto !important;
      user-select: auto !important;
    }
  `

  return (
    <>
    <style>{previewSeamCss}</style>
    {/* Suppress every visual cue the vendored AddSectionDivider draws to
        signal "this is a band of UI between sections" — gray scrim, top &
        bottom 60px drop-shadow gradients, and 1px edge strokes. For the
        initial chat-trigger state (Figma SQSP-Scratchpad node 3:1434) we
        want only the prompt pill floating at the seam, with no surrounding
        chrome. The IdeaCarousel still draws its own #E7E7E7 once generation
        starts, so the gray returns for that downstream state without further
        changes. */}
    <style>{`
      /* Floating-overlay overrides only apply when the divider is in idle
         state — i.e. initial chat trigger, no submitted prompt yet. Once the
         divider flips to data-state="generating" (after submit) we let the
         vendor's native scrim + drop shadows render so the sections split
         apart for the generation step. */
      [data-divider][data-state="idle"] > div > div:nth-child(2) {
        background: transparent !important;
      }
      [data-divider][data-state="idle"] [style*="height: 60px"][style*="linear-gradient"] {
        opacity: 0 !important;
      }
      [data-divider][data-state="idle"] [style*="height: 1px"][style*="background: rgba(255"] {
        opacity: 0 !important;
      }
      /* Preview Mode: lock down every section wrapper outside the preview
         slot. The preview iframe lives inside the active-seam wrapper
         without a [data-section-id] of its own, and the bottom chrome /
         comment modal / pins are portaled to <body>, so neither matches
         these selectors. Surrounding sections (hero, split, inserted)
         all carry data-section-id; the seam wrappers themselves carry
         [data-divider="seamKey"].

         The :has(> [data-section-id]) selector also disables vendor's
         SectionWrapper outer div — it owns the section-level hover state
         that surfaces the Add Block toolbar + outline border. Without
         this, pointer-events:none on the inner [data-section-id] still
         leaves the vendor wrapper hot. The seam-specific carve-out for
         the active preview seam is injected dynamically below (the
         home-seam style element) so the literal seam key isn't pinned
         into this static stylesheet. */
      body[data-preview-active="true"] [data-section-id],
      body[data-preview-active="true"] :has(> [data-section-id]):not([data-canvas-root]) {
        pointer-events: none !important;
        user-select: none !important;
      }
      /* Hide the GenerateSectionDivider's chat pill (and its glow) during
         preview — BottomChrome takes over with the same component. The
         FLIP morph anchored to the captured rect makes it feel like a
         single pill traveling from the seam to the docked position. The
         carve-out via [data-bottom-chrome="1"] keeps BottomChrome's pill
         visible. */
      body[data-preview-active="true"] .chat-glow-wrap {
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 200ms ease !important;
      }
      body[data-preview-active="true"] [data-bottom-chrome="1"] .chat-glow-wrap {
        opacity: 1 !important;
        pointer-events: auto !important;
      }
      /* Hide section-hover affordances (Edit Section FAB) on every
         surrounding section in Preview Mode. The pointer-events lockdown
         above already prevents :hover from firing, but be explicit so any
         JS-driven hover state can't show the FAB either. */
      body[data-preview-active="true"] .edit-section-fab,
      body[data-preview-active="true"] .edit-section-fab-sticky {
        display: none !important;
      }
      /* Hide GenerateSectionDivider's closed-state row (AddSectionButton
         + orb slot) and its PersistentOrb, anchored at the section seam.
         Targeted via :has + aria-label to avoid an invasive prop refactor.
         The orb is restored when previewState clears. */
      body[data-preview-active="true"] div:has(> [data-orb-slot]),
      body[data-preview-active="true"] [aria-label="Open generate-section chat"],
      body[data-preview-active="true"] [aria-label="Submit prompt"],
      body[data-preview-active="true"] [aria-label="Generating sections"] {
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 200ms ease !important;
      }
      /* Carve-out: BottomChrome's submit orb shares the "Submit prompt"
         label, so re-enable it inside the bottom-chrome region. */
      body[data-preview-active="true"] [data-bottom-chrome="1"] [aria-label="Submit"] {
        opacity: 1 !important;
        pointer-events: auto !important;
      }
      /* While a chip-hover ghost-type is in progress, render the textarea's
         characters in secondary gray. Committing (tap) clears data-ghosted so
         the style flips back to the textarea's native primary color. */
      .chat-glow-wrap textarea[data-ghosted="active"] {
        color: #767676 !important;
      }
      /* Submit button state transitions. Disabled (Figma node 11:2731) hides
         the dark radial-gradient SVG and tints the arrow #D3D3D3; active
         restores the gradient and white arrow. Animates between the two with
         a slight scale-up + opacity dissolve to draw the eye on activation. */
      [data-submit-state] {
        transition: transform 350ms cubic-bezier(0.22, 1.15, 0.36, 1) !important;
      }
      [data-submit-state] > div:first-child {
        transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      [data-submit-state] > div:last-child path {
        transition: fill 220ms ease-out !important;
      }
      [data-submit-state="disabled"] {
        background-image: none !important;
        background-color: transparent !important;
        border-color: transparent !important;
        box-shadow: none !important;
        transform: scale(0.85) !important;
      }
      [data-submit-state="disabled"] > div:first-child {
        opacity: 0 !important;
      }
      [data-submit-state="disabled"] > div:last-child path {
        fill: #D3D3D3 !important;
      }
      ${VARIANTS_COUNTER_CSS}
      ${SUBMIT_TOOLTIP_CSS}
    `}</style>
    <div
      ref={canvasRef}
      onClick={onDeselectBlock}
      data-canvas-root=""
      style={{
        position: 'absolute',
        inset: 0,
        overflow: focusedCanvas ? 'hidden' : 'auto',
        cursor: 'default',
        background: (focusedCanvas || isPanelOpen)
          ? 'var(--background-color)'
          : pageContent.canvasBackground ?? undefined,
        transition: 'background 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* ── Section 1: Header ── */}
      {/* Section z-indexes intentionally omitted: the SectionWrapper draws its
          selection outline at z-101 inside its own stacking context, so an
          explicit section z-index would trap that outline at the section's
          level (z 1-3) and let our floating chat overlays cover it. With no
          stacking context here the outline escapes to the canvas, rendering
          as a foreground element on top of the gradient scrim. */}
      <HeaderSectionWrapper
        disabled={focusedCanvas || isPanelOpen}
      >
        {pageContent.brandWordmark === 'river' ? (
          // River header — sits transparently over the hero photo so the
          // full-bleed image extends up behind the nav. Layout matches the
          // demo's "navAboveTitle" / centered-wordmark pattern:
          //   left:   Programs · About · Contact
          //   center: River Golf Training
          //   right:  Cart icon · Book a Lesson (bordered/outlined)
          <div style={{
            position: 'relative',
            width: '100%',
            // Transparent so the hero photo (which extends up by 80px via
            // negative `top` on its own bg image) shows through the
            // header — visual continuity, separate edit containers.
            background: 'transparent',
            // Lift above the hero section's bleed-up image (which paints
            // later in DOM order and would otherwise cover the nav text).
            zIndex: 10,
          }}>
            {(() => {
              const headerFg = pageContent.headerForeground ?? '#FFFFFF'
              return (
            <nav aria-hidden="true" style={{
              ...dissolveStyle,
              position: 'relative',
              height: 80,
              display: 'flex',
              alignItems: 'center',
              // Match the .river-fluid gutter (28px fixed) so the
              // header's edge alignment matches the section content below.
              padding: '0 28px',
              fontFamily: "'Geist', 'Helvetica Neue', sans-serif",
              WebkitFontSmoothing: 'antialiased',
              color: headerFg,
            }}>
              {/* Left: nav items — Phase 1.2 wires Programs to its index
                  page; About + Contact stay visual-only until those pages
                  exist (Phase 2+ may wire them). */}
              <div style={{
                flex: '1 1 0',
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'center',
                gap: 32,
              }}>
                {pageContent.navItems.map((item) => {
                  const isProgramsNav = item === 'Programs'
                  const handleClick = isProgramsNav && onNavigatePage
                    ? () => onNavigatePage('river-programs')
                    : undefined
                  return (
                    <span
                      key={item}
                      onClick={handleClick}
                      style={{
                        fontFamily: "'Geist', 'Helvetica Neue', sans-serif",
                        fontSize: 14,
                        fontWeight: 400,
                        color: headerFg,
                        lineHeight: 1,
                        cursor: handleClick ? 'pointer' : 'default',
                      }}
                    >{item}</span>
                  )
                })}
              </div>

              {/* Center: wordmark — clickable on every River page (returns
                  the user to the homepage). The wrapper carries the click
                  handler so the SVG's existing currentColor styling is
                  untouched. */}
              <div
                onClick={onNavigatePage ? () => onNavigatePage('river') : undefined}
                style={{
                  flex: '0 0 auto',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '0 24px',
                  cursor: onNavigatePage ? 'pointer' : 'default',
                }}
              >
                <BrandWordmark kind="river" fill={headerFg} />
              </div>

              {/* Right: cart + Book a Lesson (bordered) */}
              <div style={{
                flex: '1 1 0',
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 24,
              }}>
                {/* Cart icon */}
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                  <path d="M3 5h2.5l2 11h11l2-8H6.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="9" cy="19.5" r="1.4" fill="currentColor" stroke="none" />
                  <circle cx="17" cy="19.5" r="1.4" fill="currentColor" stroke="none" />
                </svg>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '12px 22px',
                  background: 'transparent',
                  color: headerFg,
                  border: `1px solid ${headerFg}`,
                  borderRadius: 9999,
                  fontFamily: "'Geist', 'Helvetica Neue', sans-serif",
                  fontSize: 13,
                  fontWeight: 400,
                  letterSpacing: '0.01em',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                  cursor: 'default',
                }}>
                  Book a Lesson
                </div>
              </div>
            </nav>
              )
            })()}
          </div>
        ) : (
          // Raquel header — original Sudospace layout (left wordmark, center nav,
          // right Log In + Get Started).
          <div style={{
            position: 'relative',
            width: '100%',
            background: 'var(--background-color)',
          }}>
            <nav aria-hidden="true" style={{
              ...dissolveStyle,
              position: 'relative',
              height: 80,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 33px',
              fontFamily: 'var(--font-family-heading)',
              WebkitFontSmoothing: 'antialiased',
            }}>
              <div style={{ flex: '1 0 0', display: 'flex' }}>
                <BrandWordmark kind={pageContent.brandWordmark} />
              </div>
              <div style={{
                flex: '3 0 0',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 32,
                height: '100%',
              }}>
                {pageContent.navItems.map((item) => (
                  <span key={item} style={{
                    fontSize: 14,
                    fontWeight: 500,
                    textTransform: 'uppercase',
                    color: 'var(--color-heading)',
                    lineHeight: '1em',
                    cursor: 'default',
                  }}>{item}</span>
                ))}
              </div>
              <div style={{ flex: '1 0 0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 24 }}>
                <span style={{
                  fontSize: 14,
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  color: 'var(--color-heading)',
                  lineHeight: '1em',
                  cursor: 'default',
                }}>Log In</span>
                <div style={{
                  padding: '24px 32px',
                  background: 'var(--color-heading)',
                  color: 'var(--background-color)',
                  fontSize: 14,
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  lineHeight: '1em',
                  whiteSpace: 'nowrap',
                  cursor: 'default',
                }}>
                  Get Started
                </div>
              </div>
            </nav>
          </div>
        )}
      </HeaderSectionWrapper>

      {!isRiverActive && (<>
      {/* ── Add Section divider — between header and hero (SIMPLIFIED) ──
          On Raquel, the header↔hero seam is intentionally NOT wired to
          the full chat / Generate Section experience. Both buttons
          (Add Section + AI orb) just fire the prototype's confetti
          effect; the canonical chat seam is hero↔split below.

          River uses the full chat experience here via
          renderDividerSeam(seam(null, 'river-hero')) above; the inert
          lockup is Raquel-only.

          Future: if Raquel wants the full chat experience here, swap
          the inert row for a renderDividerSeam(seam(null, 'hero'))
          call. See `GENERATE_SECTION_DIVIDER.md` → "How to extend".

          Wrapper takes 0 height in flow + overflow:visible so the row
          floats on the seam without pushing sections apart. zIndex 200
          stacks above the Edit Site Header scrim (z-101) so the row
          paints on top of the header overlay when both are visible. */}
      <div
        ref={(el) => {
          if (el) dividerWrapperRefs.current.set(raquelTopSeamKey, el)
          else dividerWrapperRefs.current.delete(raquelTopSeamKey)
        }}
        data-divider={raquelTopSeamKey}
        data-state="idle"
        style={{
          ...floatWrapStyle(false),
          ...dissolveStyle,
          zIndex: 200,
        }}
      >
        {/* Edge-to-edge seam line — same 2px #0072f0 stroke as the
            SectionWrapper hover outline. Fades in/out with the lockup
            so it doesn't float without context. */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            height: 2,
            transform: 'translateY(-50%)',
            background: '#0072f0',
            opacity: topSeamHovered ? 1 : 0,
            transition: 'opacity 160ms cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
        <div style={{ ...floatInnerStyle(false), position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              whiteSpace: 'nowrap',
              opacity: topSeamHovered ? 1 : 0,
              pointerEvents: topSeamHovered ? 'auto' : 'none',
              transition: 'opacity 160ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <AddSectionButton onClick={(e) => spawnBlackConfetti(e)} />
            <DummyAIOrb onClick={(e) => spawnBlackConfetti(e)} />
          </div>
        </div>
      </div>
      {insertedSections.filter(s => s.dividerKey === raquelTopSeamKey).map(s => (
        <InsertedSection
          key={s.id}
          sectionId={s.id}
          html={s.html}
          activeSectionId={activeSectionId}
          schema={s.id === activeSectionId ? activeSectionSchema : null}
          schemaValues={s.id === activeSectionId ? activeSectionSchemaValues : undefined}
          containerStyles={s.id === activeSectionId ? containerStylesProp : undefined}
          wrapperRef={(el) => sectionRefs.current.set(s.id, el)}
          onVisibilityChange={onSectionVisibility}
          onSelect={onSectionSelect}
          isPanelOpen={isPanelOpen}
          palette={palette}
          buttonPack={buttonPack}
          themeBg={sectionThemeBgs[s.id]}
          sectionThemeId={sectionThemeIds[s.id]}
        />
      ))}
      {/* Divider 0 bottom-instance removed (used to render below inserted
          sections at div 0). Divider 0 no longer hosts the chat XP, so
          this code path is unreachable — sections can't be inserted at
          div 0 without chat. See GENERATE_SECTION_DIVIDER.md. */}
      </>)}

      {activePageId === 'river-pdp' ? (
        // Interior River PDP — sections render between the auto-applied
        // chrome header (HeaderSectionWrapper, brandWordmark==='river')
        // and the RiverFooter imported by the page component itself. The
        // `renderSeamedSections` helper interleaves SeamRails between PDP
        // sections (and any inserted sections constrained to PDP's section
        // IDs) so the inline + Add Section affordances work identically to
        // the homepage.
        <ProductDetailPage slug={pdpSlug} renderSeamedSections={renderSeamedSections} />
      ) : activePageId === 'river-programs' ? (
        <ProgramsPage renderSeamedSections={renderSeamedSections} />
      ) : pageContent.brandWordmark === 'river' ? (
        <>
          {/* River homepage — section list is the canonical 8-entry
              skeleton; `renderSeamedSections` (Phase 1.2) drives the
              topo-sort + seam interleaving formerly inlined here. Every
              River-family page now flows through the same helper, so any
              fragility around seam keying lives in one place (above
              `renderInsertedSectionInline`). The homepage uses entry-shape
              renderers so it can thread `onSectionPicked` + `onNavigateToPdp`
              into the static section components (only RiverPrograms reads
              the PDP nav prop today; the others accept it and ignore it). */}
          {renderSeamedSections(RIVER_HOMEPAGE_SECTIONS)}
        </>
      ) : (
      <>
      {/* ── Section 2: Hero ── */}
      <SectionWrapper
        sectionId="hero"
        sectionLabel="Text"
        onBlockPicked={onBlockPicked}
        disabled={focusedCanvas || isPanelOpen}
      >
        <div className="section-hover-zone" data-section-id="hero" style={{
          position: 'relative',
          width: '100%',
          height: heroHeight,
          background: 'var(--background-color)',
          overflow: 'visible',
        }}>
          {/* Edit Section FAB — hero */}
          {!isPanelOpen && !focusedCanvas && !chatOpenKeys.has(seam('hero', 'split')) && <EditSectionFab onClick={(e) => spawnBlackConfetti(e)} />}
          {/* FE grid — inside section content, above bg, below blocks */}
          {(showGrid === 'fluid' || anyBlockDragging) && <FluidEngineGrid fadeIn={anyBlockDragging && showGrid !== 'fluid'} />}
          {/* Hero headline — Text block (text from active page) */}
          <BlockHover label="Text" blockId="hero-headline" draggedPosition={blockPositions['hero-headline']} onBlockDrop={setBlockPos} onDragStateChange={handleDragStateChange} disabled={focusedCanvas || isPanelOpen} canvasWidth={canvasWidth} sectionHeight={heroHeight} style={{
            ...dissolveStyle,
            position: 'absolute',
            top: feSnapTop(95, canvasWidth),
            left: 0,
            right: 0,
            height: feRowsHeight(5, canvasWidth),
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{
              fontSize: 'clamp(160px, 25vw, 360px)',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              color: 'var(--color-heading)',
              whiteSpace: 'nowrap',
              lineHeight: 0.88,
              userSelect: 'none',
              textAlign: 'center',
              transform: 'translateX(-1%)',
            }}>
              {pageContent.heroHeadline}
            </div>
          </BlockHover>

          {/* Body copy + CTA — Text block (text from active page) */}
          <BlockHover label="Text" blockId="hero-body" draggedPosition={blockPositions['hero-body']} onBlockDrop={setBlockPos} onDragStateChange={handleDragStateChange} disabled={focusedCanvas || isPanelOpen} canvasWidth={canvasWidth} sectionHeight={heroHeight} style={{
            ...dissolveStyle,
            position: 'absolute',
            left: 'calc(33px + 1 * (100% - 33px) / 12)',
            top: feSnapTop(heroHeight * 0.62, canvasWidth),
            width: 'calc(3 * (100% - 33px) / 12 - 33px)',
            height: feRowsHeight(3, canvasWidth),
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}>
            <p style={{
              fontSize: 22,
              lineHeight: '1.2',
              color: 'var(--color-heading)',
              fontWeight: 400,
              marginBottom: 12,
            }}>
              {pageContent.heroBody}
            </p>
            <span style={{
              fontSize: 17.5,
              fontWeight: 400,
              textTransform: 'uppercase',
              color: 'var(--color-heading)',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
              cursor: 'pointer',
            }}>
              {pageContent.heroCta}
            </span>
          </BlockHover>

          {/* Code block — right side */}
          <div
            ref={blockRef as React.RefObject<HTMLDivElement>}
            onClick={(e) => { if (!isCodeDragging) { e.stopPropagation(); onSelectBlock() } }}
            onDoubleClick={(e) => { e.stopPropagation(); e.preventDefault(); window.getSelection()?.removeAllRanges(); onOpenIDE() }}
            onMouseEnter={() => setIsBlockHovered(true)}
            onMouseLeave={() => { if (!isCodeDragging) setIsBlockHovered(false) }}
            {...(codeBlockDraggable && !focusedCanvas ? codeDragProps : {})}
            style={isCodeDragging ? {
              position: 'absolute',
              left: codeSnappedPos.left,
              top: codeSnappedPos.top,
              width: codeBlockResolved?.width,
              height: BLOCK_H,
              overflow: 'visible',
              cursor: 'grabbing',
              userSelect: 'none',
              zIndex: 1000,
            } : {
              position: 'absolute',
              left: blockPositions['hero-code']?.left ?? 'calc(33px + 5 * (100% - 33px) / 12)',
              top: blockPositions['hero-code']?.top ?? (feSnapTop(heroHeight - heroHeight * 0.18 - BLOCK_H, canvasWidth) + feRowsHeight(2, canvasWidth) + FE_ROW_GAP),
              width: 'calc(6 * (100% - 33px) / 12 - 33px)',
              height: BLOCK_H,
              overflow: 'visible',
              cursor: codeBlockDraggable ? 'grab' : 'pointer',
              userSelect: 'none',
              transform: blockTransform ?? undefined,
              transition: blockTransform !== null
                ? 'transform 0.5s cubic-bezier(0.22, 1.12, 0.36, 1), box-shadow 0.5s ease'
                : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s ease',
              boxShadow: undefined,
              zIndex: focusedCanvas ? 5 : 2,
            }}
          >
            {/* Hover/drag state */}
            {(isBlockHovered || isCodeDragging) && !isSelected && !isPanelOpen && !focusedCanvas && (
              <>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  border: '2px solid #0072f0',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                <div style={{
                  position: 'absolute',
                  inset: -1,
                  border: '1px solid #6ca4f4',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                {!isCodeDragging && <div style={{
                  position: 'absolute',
                  left: 0,
                  top: -22,
                  zIndex: 2,
                  pointerEvents: 'none',
                }}>
                  <div style={{
                    background: '#0072f0',
                    borderRadius: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 16,
                    padding: '0.25px 6px 0.75px',
                  }}>
                    <img src="/assets/component-glyph.svg" alt="" style={{ width: 10, height: 10, filter: 'brightness(0) invert(1)' }} />
                    <span style={{
                      fontSize: 9.75,
                      fontWeight: 500,
                      fontFamily: 'var(--font-family-heading)',
                      textTransform: 'uppercase',
                      letterSpacing: 0.75,
                      lineHeight: '16px',
                      color: 'var(--color-heading)',
                      whiteSpace: 'nowrap',
                    }}>
                      maskMorph
                    </span>
                  </div>
                </div>}
              </>
            )}

            {/* Annotation bar — portaled to escape section stacking context */}
            {isSelected && !isPanelOpen && !focusedCanvas && !isCodeDragging && !anyBlockDragging && (
              <PortaledAnnotationBar blockRef={blockRef as React.RefObject<HTMLElement>}>
                <BlockAnnotationBar
                  key={isAnnotationExiting ? 'annotation-exit' : 'annotation'}
                  isExiting={isAnnotationExiting}
                  onOpenIDE={onOpenIDE}
                  onOpenDesignPanel={(e: React.MouseEvent) => spawnBlackConfetti(e)}
                  onDelete={(e: React.MouseEvent) => spawnBlackConfetti(e)}
                />
              </PortaledAnnotationBar>
            )}

            {/* Selection border */}
            {isSelected && !focusedCanvas && (
              <>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  border: '2px solid #0072f0',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                <div style={{
                  position: 'absolute',
                  inset: -1,
                  border: '1px solid #6ca4f4',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                {!isCodeDragging && !anyBlockDragging && HANDLE_POSITIONS.map((pos) => (
                  <div key={pos.key} style={{
                    position: 'absolute',
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: '#fff',
                    border: '2px solid #0072f0',
                    zIndex: 3,
                    pointerEvents: 'none',
                    ...pos.style,
                  }} />
                ))}
              </>
            )}

          </div>

          {/* Morphing masked hero image — follows code block position */}
          <div
            style={{
              position: 'absolute',
              left: isCodeDragging ? codeSnappedPos.left : (blockPositions['hero-code']?.left ?? 'calc(33px + 5 * (100% - 33px) / 12)'),
              top: isCodeDragging ? codeSnappedPos.top : (blockPositions['hero-code']?.top ?? (feSnapTop(heroHeight - heroHeight * 0.18 - BLOCK_H, canvasWidth) + feRowsHeight(2, canvasWidth) + FE_ROW_GAP)),
              width: isCodeDragging ? codeBlockResolved?.width : 'calc(6 * (100% - 33px) / 12 - 33px)',
              height: BLOCK_H,
              pointerEvents: 'none',
              transform: isCodeDragging
                ? `translate(${codeNaturalOffset.x - (codeSnappedPos.left - (codeBlockResolved?.left ?? 0))}px, ${codeNaturalOffset.y - (codeSnappedPos.top - (codeBlockResolved?.top ?? 0))}px)`
                : blockTransform ?? undefined,
              transition: isCodeSettling
                ? 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)'
                : isCodeDragging ? 'none' : (blockTransform !== null
                  ? 'transform 0.5s cubic-bezier(0.22, 1.12, 0.36, 1)'
                  : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'),
              zIndex: isCodeDragging ? 1001 : (focusedCanvas ? 4 : 2),
              filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.18))',
            }}
          >
            <div
              key={heroReloadKey}
              ref={heroMaskRef}
              className="hero-mask-entrance"
              style={{
                width: '100%',
                height: '100%',
                clipPath: 'polygon(23.6238% 25.712%, 87.2823% 18.0084%, 76.3762% 74.288%, 12.7177% 81.9916%)',
              }}
            >
              <img
                src="/assets/adrienne.png"
                alt=""
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 15%',
                  display: 'block',
                  transform: 'scale(1.3)',
                  transformOrigin: 'top center',
                }}
              />
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* ── Raquel hero ↔ split seam ───────────────────
          Powered by the shared renderDividerSeam helper above so the
          same source renders for River's seams too. Anchor comes from
          the seamAnchors map; the active seam gets sub-frame freshness
          via `--gsd-active-anchor-*` written by the rAF loop. */}
      {renderDividerSeam(seam('hero', 'split'))}
      {/* The old inline implementation below is now dead — kept
          temporarily so the surrounding JSX tree compiles while the
          extraction is verified. */}

      {/* ── Section 3: Vertical Split ── */}
      <SectionWrapper
        sectionId="split"
        sectionLabel="Text"
        onBlockPicked={onBlockPicked}
        // Suppress section outline when the home-seam chat (hero ↔ split)
        // is open — derived from chatOpenKeys via the explicit seam pair.
        disabled={focusedCanvas || isPanelOpen || chatOpenKeys.has(seam('hero', 'split'))}
      >
        <div aria-hidden="true" className="section-hover-zone" data-section-id="split" style={{ ...dissolveStyle, position: 'relative', height: splitHeight }}>
          {!isPanelOpen && !focusedCanvas && !chatOpenKeys.has(seam('hero', 'split')) && <EditSectionFab onClick={(e) => spawnBlackConfetti(e)} />}
          {(showGrid === 'fluid' || anyBlockDragging) && <FluidEngineGrid fadeIn={anyBlockDragging && showGrid !== 'fluid'} />}
          <VerticalSplitSection disabled={focusedCanvas || isPanelOpen} canvasWidth={canvasWidth} sectionHeight={splitHeight} blockPositions={blockPositions} onBlockDrop={setBlockPos} onDragStateChange={handleDragStateChange} />
        </div>
      </SectionWrapper>
      </>
      )}

      {/* ── 12-Column Grid Overlay ── */}
      {showGrid === 'columns' && <GridOverlay />}
    </div>
    <Analytics />
    </>
  )
}

// ── Vertical Split Section ───────────────────────────────────────────────────

function VerticalSplitSection({ disabled = false, canvasWidth = 0, sectionHeight = 0, blockPositions = {}, onBlockDrop, onDragStateChange }: { disabled?: boolean; canvasWidth?: number; sectionHeight?: number; blockPositions?: Record<string, { left: number; top: number }>; onBlockDrop?: (id: string, left: number, top: number) => void; onDragStateChange?: (dragging: boolean) => void }) {
  const { content } = useSitePage()
  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      background: '#fff',
      fontFamily: 'var(--font-family-heading)',
      WebkitFontSmoothing: 'antialiased',
    }}>
      {/* Description text — 4 rows tall, starts at row 1 (text from active page) */}
      <BlockHover label="Text" blockId="split-body" draggedPosition={blockPositions['split-body']} onBlockDrop={onBlockDrop} onDragStateChange={onDragStateChange} disabled={disabled} canvasWidth={canvasWidth} sectionHeight={sectionHeight} style={{
        position: 'absolute',
        left: 'calc(33px + 5 * (100% - 33px) / 12)',
        top: feSnapTop(feRowsHeight(2, canvasWidth) + FE_ROW_GAP, canvasWidth),
        width: 'calc(6 * (100% - 33px) / 12 - 33px)',
        height: feRowsHeight(4, canvasWidth),
        display: 'flex',
        alignItems: 'flex-end',
      }}>
        <p style={{
          fontSize: 32,
          fontWeight: 500,
          lineHeight: 1,
          color: 'var(--background-color)',
        }}>
          {content.aboutBody}
        </p>
      </BlockHover>

      {/* Website screenshot — 8 rows tall, starts at row 4 */}
      <BlockHover label="portfolioCard" blockId="split-image" draggedPosition={blockPositions['split-image']} onBlockDrop={onBlockDrop} onDragStateChange={onDragStateChange} disabled={disabled} canvasWidth={canvasWidth} sectionHeight={sectionHeight} style={{
        position: 'absolute',
        left: 'calc(33px + 1 * (100% - 33px) / 12)',
        top: feSnapTop(feRowsHeight(7, canvasWidth) + FE_ROW_GAP * 2, canvasWidth),
        width: 'calc(6 * (100% - 33px) / 12 - 33px)',
        height: feRowsHeight(8, canvasWidth),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          borderRadius: 20,
          overflow: 'hidden',
          border: '1px solid rgba(0,0,0,0.11)',
          boxShadow: '0px 24px 54px 0px rgba(186,125,125,0.17), 0px 98px 98px 0px rgba(186,125,125,0.15), 0px 220px 132px 0px rgba(186,125,125,0.09)',
          width: '100%',
        }}>
          <img
            src={content.screenshotImage}
            alt={content.screenshotAlt}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
            }}
          />
        </div>
      </BlockHover>

      {/* Link — 1 row tall, after image block */}
      <BlockHover label="Text" blockId="split-link" draggedPosition={blockPositions['split-link']} onBlockDrop={onBlockDrop} onDragStateChange={onDragStateChange} disabled={disabled} canvasWidth={canvasWidth} sectionHeight={sectionHeight} style={{
        position: 'absolute',
        left: 'calc(33px + 5 * (100% - 33px) / 12)',
        top: feSnapTop(feRowsHeight(16, canvasWidth) + FE_ROW_GAP * 2, canvasWidth),
        width: 'calc(6 * (100% - 33px) / 12 - 33px)',
        height: feRowsHeight(1, canvasWidth),
        display: 'flex',
        alignItems: 'center',
      }}>
        <span
          style={{
            fontSize: 32,
            fontWeight: 500,
            lineHeight: 1,
            color: 'var(--background-color)',
            textDecoration: 'underline',
            textDecorationSkipInk: 'none',
            cursor: 'default',
            display: 'inline-block',
          }}
        >
          {content.externalUrl}
        </span>
      </BlockHover>
    </div>
  )
}

// ── Shader-wrapped divider — plays a subtle ripple when sections split ────────

function ExpandShaderEffect() {
  const initedRef = useRef(false)

  return (
    <canvas
      ref={(canvas) => {
        if (!canvas || initedRef.current) return
        initedRef.current = true
        const p = canvas.parentElement
        const w = p?.clientWidth || 1400
        const h = p?.clientHeight || 500
        canvas.width = w
        canvas.height = h
        const gl = canvas.getContext('webgl2')
        if (gl) initShader(gl, w, h)
      }}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  )
}

// Standalone shader init — single radial burst then fade to gray
function initShader(gl: WebGL2RenderingContext, w: number, h: number, onComplete?: () => void): () => void {
  const vsSrc = `#version 300 es
precision mediump float;
layout(location=0) in vec4 a_position;
void main(){gl_Position=a_position;}`

  const fsSrc = `#version 300 es
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
out vec4 fragColor;
void main(){
  float t=u_time;
  vec2 uv=(gl_FragCoord.xy-0.5*u_resolution.xy)/min(u_resolution.x,u_resolution.y);
  float d=length(uv);

  // Expanding ring: radius grows outward over time
  float radius=t*0.8; // ring expands outward fast
  float ring=1.0-smoothstep(radius-0.08,radius,d); // sharp leading edge
  ring*=smoothstep(0.0,radius*0.5,d); // hollow center (already passed)

  // Fade out the whole effect over time
  float fade=1.0-smoothstep(0.8,2.5,t);
  float shape=ring*fade;

  // Bayer 4x4 dithering
  int bayer[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
  vec2 px=gl_FragCoord.xy/3.0;
  ivec2 p=ivec2(mod(px,4.0));
  float dith=float(bayer[p.y*4+p.x])/16.0-0.5;
  float res=step(0.5,shape+dith);

  // Gray on gray
  vec3 bg=vec3(0.906); // #E7E7E7
  vec3 fg=vec3(0.82);  // slightly darker
  vec3 c=mix(bg,fg,res*0.5);
  fragColor=vec4(c,1.0);
}`

  const vs = gl.createShader(gl.VERTEX_SHADER)!
  gl.shaderSource(vs, vsSrc); gl.compileShader(vs)
  const fs = gl.createShader(gl.FRAGMENT_SHADER)!
  gl.shaderSource(fs, fsSrc); gl.compileShader(fs)
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return () => {} }

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.viewport(0, 0, w, h)

  const uTime = gl.getUniformLocation(prog, 'u_time')
  const uRes = gl.getUniformLocation(prog, 'u_resolution')
  const start = performance.now()

  const render = () => {
    const elapsed = (performance.now() - start) / 1000
    if (elapsed > 3) {
      gl.clearColor(0.906, 0.906, 0.906, 1.0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.deleteProgram(prog)
      onComplete?.()
      return
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(prog)
    if (uTime) gl.uniform1f(uTime, elapsed)
    if (uRes) gl.uniform2f(uRes, w, h)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    raf = requestAnimationFrame(render)
  }
  let raf = requestAnimationFrame(render)
  return () => cancelAnimationFrame(raf)
}

// ── Component placeholder ─────────────────────────────────────────────────────

/** Lightweight portal that positions children at a section's top-right, tracking scroll. */
function PortaledFab({ sectionRef, children }: { sectionRef: React.RefObject<HTMLElement | null>; children: React.ReactNode }) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const update = () => {
      const r = el.getBoundingClientRect()
      setPos({ top: r.top + 14, right: window.innerWidth - r.right + 14 })
    }
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [sectionRef])

  if (!pos) return null
  return ReactDOM.createPortal(
    <div style={{ position: 'fixed', top: pos.top, right: pos.right, zIndex: 10000, pointerEvents: 'auto' }}>
      {children}
    </div>,
    document.body,
  )
}

function EditSectionFab({ onClick }: { onClick: (e: React.MouseEvent) => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      className="edit-section-fab-sticky"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 3,
        height: 0,
        display: 'flex',
        justifyContent: 'flex-end',
        pointerEvents: 'none',
      }}
    >
    <div
      className="edit-section-fab"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        marginTop: 14,
        marginRight: 14,
        zIndex: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        padding: '0 20px',
        background: '#FAFAFA',
        border: '1px solid #E7E7E7',
        borderRadius: 11,
        boxShadow: '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)',
        cursor: 'pointer',
        overflow: 'hidden',
        opacity: 0,
        transform: 'translateY(-4px)',
        transition: 'opacity 0.15s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: 'none',
      }}
    >
      {/* Inset hover fill */}
      <div style={{
        position: 'absolute',
        inset: 3,
        borderRadius: 8,
        background: 'rgba(0,0,0,0.05)',
        opacity: hovered ? 1 : 0,
        transition: 'opacity 0.15s ease',
        pointerEvents: 'none',
      }} />
      <div style={{ position: 'relative', width: 14, height: 14, marginRight: 10, color: '#0E0E0E' }}>
        <EditIcon />
      </div>
      <span style={{
        position: 'relative',
        fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
        fontWeight: 600,
        fontSize: 12,
        lineHeight: '22px',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        color: '#0E0E0E',
        whiteSpace: 'nowrap',
      }}>
        Edit Section
      </span>
    </div>
    </div>
  )
}

function InsertedSection({ sectionId, html, activeSectionId, isPanelOpen: panelOpen = false, chatOpen = false, schema, schemaValues, containerStyles, wrapperRef, onVisibilityChange, onSelect, onAskFollowUp, onRemove, palette, buttonPack, themeBg, sectionThemeId }: {
  sectionId: string
  html: string
  activeSectionId?: string | null
  isPanelOpen?: boolean
  /** When true (the chat above this section is open), the section's
   *  Edit Section FAB is suppressed so it doesn't compete with the
   *  chat affordance. */
  chatOpen?: boolean
  schema?: import('./types/schema-extensions').TabbedComponentSchema | null
  schemaValues?: Record<string, unknown>
  containerStyles?: import('./types/schema-extensions').ContainerStyles
  wrapperRef?: (el: HTMLDivElement | null) => void
  onVisibilityChange?: (sectionId: string, isVisible: boolean) => void
  onSelect?: (sectionId: string) => void
  onAskFollowUp?: (sectionId: string) => void
  onRemove?: (sectionId: string) => void
  palette?: string[]
  buttonPack?: ButtonPack
  /** Resolved background color for the section's current color theme. Drives
   *  the wrapper div's background so vertical padding added via container
   *  styles fills with the theme's bg role, not a stale HTML-parsed value. */
  themeBg?: string
  /** Current section theme id from foundation state. A dedicated reconciler
   *  effect stamps this onto the iframe's section element on every change
   *  AND on every iframe reload (via loadCounter), so theme selection is
   *  preserved across srcdoc rebuilds without persisting to `s.html`. */
  sectionThemeId?: SectionThemeId
}) {
  const isActive = sectionId === activeSectionId
  const isEditorOpen = isActive && panelOpen
  const ref = useRef<HTMLIFrameElement>(null)
  const observerRef = useRef<HTMLDivElement | null>(null)
  const sectionRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>
  const [height, setHeight] = useState(0)
  const [hovered, setHovered] = useState(false)
  // Increments on every iframe `load` event. Used as a dependency on the
  // schema-apply effect so schema values get re-applied against the fresh
  // contentDocument after any srcdoc rebuild (theme swap, code edit, fixup
  // pass). Without this, edits vanish when the iframe reloads because the
  // schema-apply effect captures `iframe.contentDocument` synchronously at
  // the start and then doesn't re-run when the async reload completes.
  const [loadCounter, setLoadCounter] = useState(0)
  const measured = height > 0

  // Keep live references to the palette + button pack so srcDoc rebuilds
  // (triggered by html changes, not theme changes) always use the current
  // theme state. Theme-only updates flow via the `theme-css-update` and
  // `button-pack-css-update` postMessage channels.
  const paletteRef = useRef(palette)
  paletteRef.current = palette
  const buttonPackRef = useRef(buttonPack)
  buttonPackRef.current = buttonPack
  const srcDoc = React.useMemo(
    () => wrapSrcdoc(html, paletteRef.current, buttonPackRef.current),
    [html],
  )

  // IntersectionObserver — dismiss editor when section is < 10% visible
  useEffect(() => {
    const el = observerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => onVisibilityChange?.(sectionId, entry.isIntersecting),
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [sectionId, onVisibilityChange])

  // Height measurement — measure once on load, then periodically for image/font settling
  useEffect(() => {
    const iframe = ref.current
    if (!iframe) return

    const measureHeight = () => {
      try {
        const doc = iframe.contentDocument
        if (!doc) return
        // Read the first <section>'s height if it exists, otherwise use body
        const section = doc.querySelector('section')
        const h = section
          ? section.getBoundingClientRect().height
          : Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
        if (h > 10 && h < 5000) setHeight(Math.ceil(h))
      } catch { /* cross-origin or not ready */ }
    }

    // Measure on load AND bump loadCounter so the schema-apply effect
    // re-runs against the fresh contentDocument. This is the "doorbell" that
    // catches every iframe reload scenario (theme swap, code edit, fixup
    // pass) — see project_iframe_pipeline_decisions.md for why this is
    // preferred over trying to avoid srcdoc rebuilds.
    const onLoad = () => {
      measureHeight()
      setLoadCounter(c => c + 1)
    }
    iframe.addEventListener('load', onLoad)

    // Measure aggressively after load for images/fonts/scripts that load async
    const timers = [100, 300, 600, 1000, 2000].map(delay =>
      setTimeout(measureHeight, delay)
    )

    // Fallback: if no valid height after 2s, use min-height so section is always visible
    const fallbackTimer = setTimeout(() => {
      setHeight(prev => prev > 0 ? prev : 600)
    }, 2000)

    return () => {
      iframe.removeEventListener('load', onLoad)
      timers.forEach(clearTimeout)
      clearTimeout(fallbackTimer)
    }
  }, [])

  // ── Section theme attribute reconciler ──
  // Keeps the live iframe DOM's `data-section-theme` attribute in sync with
  // the current theme from foundation state. Runs on (a) sectionThemeId
  // changes (theme swap via the Design panel) and (b) iframe reloads (via
  // loadCounter bumps from the onLoad handler).
  //
  // Why this exists: `handleSectionThemeChange` used to persist theme swaps
  // into `s.html`, which triggered a full srcdoc rebuild and produced a
  // visible flash on every click. That's gone now. The live DOM mutation in
  // `handleSectionThemeChange` gives immediate visual feedback; this effect
  // is the safety net that re-applies the current theme after any iframe
  // rebuild (fixup pass, schema-apply legacy fallback) so theme selection
  // survives without needing `s.html` to carry the state.
  //
  // Declarative + idempotent: each fire reads the target theme and the
  // current DOM attribute, and only writes if they differ. No-op during
  // normal theme swaps (live mutation already did the work); only earns
  // its keep across reloads.
  useEffect(() => {
    if (!sectionThemeId) return
    const iframe = ref.current
    const doc = iframe?.contentDocument
    if (!doc) return
    // Mirror handleSectionThemeChange's strategy: flip every element that
    // carries the attribute (outer section + any nested descendants the LLM
    // may have tagged), fall back to the first <section> if none are tagged.
    const themed = doc.querySelectorAll('[data-section-theme]')
    if (themed.length > 0) {
      themed.forEach(el => {
        if (el.getAttribute('data-section-theme') !== sectionThemeId) {
          el.setAttribute('data-section-theme', sectionThemeId)
        }
      })
    } else {
      const section = doc.querySelector('section')
      if (section && section.getAttribute('data-section-theme') !== sectionThemeId) {
        section.setAttribute('data-section-theme', sectionThemeId)
      }
    }
  }, [sectionThemeId, loadCounter])

  // Apply schema value changes via targeted DOM updates (no flash)
  // Falls back to srcdoc rebuild for legacy sections without binding metadata
  const appliedSchemaRef = useRef<string>('')
  const processedSignalsRef = useRef<Set<string>>(new Set())
  const listDiagnosticRef = useRef<string>('')
  useEffect(() => {
    if (!isActive || !schema || !schemaValues) return
    const iframe = ref.current
    if (!iframe) return

    const tSchema = schema as Record<string, AnySchemaField>
    const doc = iframe.contentDocument
    // Cache the live iframe HTML once per effect — used for var() reference checks
    // when the html prop is stale (fixup ran but hasn't re-rendered yet)
    const liveHtml = doc?.documentElement?.outerHTML ?? ''

    // ── One-shot diagnostic for list fields ──
    // Dump DOM structure when a list-bearing schema first applies, so we can
    // see whether the model actually produced [data-list-item] wrappers
    const listFields = Object.entries(tSchema).filter(([, f]) => isListField(f))
    if (listFields.length > 0 && doc?.documentElement && listDiagnosticRef.current !== sectionId) {
      const allListItems = doc.querySelectorAll('[data-list-item]')
      const firstItem = allListItems[0]
      const firstItemSchemas = firstItem
        ? Array.from(firstItem.querySelectorAll('[data-schema]')).map(el => el.getAttribute('data-schema'))
        : []
      console.log(
        `[list-diagnostic] section: ${sectionId}` +
        ` | [data-list-item] in DOM: ${allListItems.length}` +
        ` | schema list fields: ${listFields.map(([k, f]) => `${k}(count=${(f as TabbedListSchemaField).defaultCount})`).join(', ')}` +
        ` | first item data-schema attrs: [${firstItemSchemas.join(', ')}]` +
        ` | first item HTML: ${firstItem?.outerHTML?.slice(0, 200) ?? 'NONE'}`
      )

      // ── CSS-class-existence verification for class-binding fields ──
      //
      // Catches the third failure mode of class-bound variants: the LLM
      // emits the schema field with a classMap, the runtime swaps the
      // class on the wrapper, but the section's <style> never defined
      // the class so nothing visually changes. Pure prompt rules can't
      // catch this; the runtime can.
      //
      // Walks every class-bound field in the schema (top-level + per-item)
      // and console.warns if any classMap value isn't found in the
      // section's stylesheets. Empty-string entries (default/base
      // variants) are skipped because "no class" needs no definition.
      const allCss = Array.from(doc.querySelectorAll('style'))
        .map(s => s.textContent || '')
        .join('\n')
      const definedClasses = new Set<string>()
      const classRe = /\.([a-zA-Z][\w-]*)/g
      let m: RegExpExecArray | null
      while ((m = classRe.exec(allCss)) !== null) {
        definedClasses.add(m[1])
      }
      const checkClassField = (path: string, f: TabbedSchemaField) => {
        if (f.binding !== 'class' || !f.classMap) return
        const missing: string[] = []
        for (const [optionValue, className] of Object.entries(f.classMap)) {
          if (!className) continue // empty = no class for this option, valid
          if (!definedClasses.has(className)) {
            missing.push(`${optionValue}→.${className}`)
          }
        }
        if (missing.length) {
          console.warn(
            `[schema-verify] Class-binding "${path}" references undefined CSS classes: ${missing.join(', ')}` +
            ` — the segmented control will swap classes on the target but no visual change will occur` +
            ` because the section's <style> blocks don't define these classes. The LLM emitted the` +
            ` schema field without the matching CSS rules. Either edit the section to add the missing` +
            ` class definitions, or remove the variant field from the schema.`
          )
        }
      }
      for (const [k, field] of Object.entries(tSchema)) {
        if (isListField(field)) {
          for (const [itemKey, itemField] of Object.entries(field.itemSchema)) {
            checkClassField(`${k}[].${itemKey}`, itemField as TabbedSchemaField)
          }
        } else {
          checkClassField(k, field as TabbedSchemaField)
        }
      }

      listDiagnosticRef.current = sectionId
    }

    // ── Helper: apply a single binding to the iframe DOM ──
    //
    // `scope` lets list-item callers constrain the target query to a specific
    // [data-list-item] element rather than the global document. When `scope`
    // is provided AND the target is the list-item wrapper sentinel itself
    // ([data-list-item] or empty), the binding applies directly to scope.
    // Otherwise the target query runs scoped to it. Top-level callers pass
    // `scope = null` to query the whole document.
    const applyBinding = (
      field: TabbedSchemaField,
      target: string,
      value: unknown,
      scope: HTMLElement | null = null,
    ): boolean => {
      if (!doc?.documentElement || !field.binding) return false
      const newStr = String(value)

      // Resolve the target element. The "wrapper sentinel" pattern lets a
      // list-item field bind to its own [data-list-item] wrapper rather than
      // a child — required for class bindings that swap variant classes on
      // the item itself.
      const queryRoot: ParentNode = scope ?? doc
      const isWrapperTarget = scope !== null && (
        target === '[data-list-item]' || target === '' || target === '&'
      )
      const resolveEl = (): HTMLElement | null => {
        if (isWrapperTarget) return scope
        try {
          return queryRoot.querySelector(target) as HTMLElement | null
        } catch {
          return null
        }
      }

      switch (field.binding) {
        case 'cssVar': {
          const cssVal = field.unit ? `${value}${field.unit}` : newStr
          doc.documentElement.style.setProperty(target, cssVal)
          // Check both the html prop and the live iframe DOM for var() references.
          // The fixup may have patched the html but the prop hasn't re-rendered yet.
          const varRef = `var(${target})`
          return html.includes(varRef) || liveHtml.includes(varRef)
        }
        case 'textContent': {
          const el = resolveEl()
          if (el) { el.textContent = newStr; return true }
          return false
        }
        case 'attribute': {
          const el = resolveEl()
          if (el && field.attribute) { el.setAttribute(field.attribute, newStr); return true }
          return false
        }
        case 'class': {
          // Variant select with a classMap — swap CSS classes on the target
          // element. Remove every class in the map first (so the previous
          // variant's class is cleared), then add the class for the newly
          // selected value. Empty-string class means "no class for this
          // option" — that's a valid entry used by default/base variants.
          const classMap = field.classMap
          if (!classMap) return false
          const el = resolveEl()
          if (!el) return false
          for (const mappedClass of Object.values(classMap)) {
            if (mappedClass) el.classList.remove(mappedClass)
          }
          const nextClass = classMap[newStr]
          if (nextClass) el.classList.add(nextClass)
          return true
        }
      }
      return false
    }

    // ── List item count reconciliation ──
    // Walk every list field in the schema and bring the DOM's list-item
    // count into line with the authoritative `${listKey}_count` value in
    // schemaValues. DECLARATIVE and IDEMPOTENT — calling it on every
    // schema-apply fire is a no-op when the DOM already matches. Crucially,
    // survives iframe reloads because it's a pure function of
    // (currentDOM, schemaValues), with no dependency on previously-processed
    // signals or ref state.
    //
    // This supersedes the old signal-based `${listKey}__add` /
    // `${listKey}__remove` nonce system, which failed on iframe reloads
    // because the nonces in the dedup ref would silently skip re-application
    // after the DOM was wiped by a srcdoc rebuild — producing the "theme
    // swap resets list items" bug that was specific to Index-type sections.
    //
    // The signals still get emitted by ContentPanel but are now ignored.
    //
    // LIMITATION: sections with multiple list fields share a single
    // [data-list-item] query and will all mutate the first container found.
    // Same as the previous implementation — fix is out of scope here.
    const listItemPattern = /^(.+)_item_(\d+)_(.+)$/
    let listMutated = false
    for (const [listKey, field] of Object.entries(tSchema)) {
      if (!isListField(field)) continue
      const countKey = `${listKey}_count`
      const rawCount = schemaValues[countKey]
      if (typeof rawCount !== 'number') continue
      const targetCount = Math.max(0, Math.floor(rawCount))

      const container = doc?.querySelector('[data-list-item]')?.parentElement
      if (!container || !doc) continue

      let currentCount = container.querySelectorAll('[data-list-item]').length
      if (currentCount === targetCount) continue

      // Grow: clone the current last item
      while (currentCount < targetCount) {
        const last = container.querySelector('[data-list-item]:last-child')
        if (!last) break
        const clone = last.cloneNode(true) as HTMLElement
        container.appendChild(clone)
        currentCount++
      }

      // Shrink: remove the current last item
      while (currentCount > targetCount) {
        const last = container.querySelector('[data-list-item]:last-child')
        if (!last) break
        last.remove()
        currentCount--
      }

      // Re-index --i for stagger animations. The technical-contract Stagger
      // Pattern instructs the LLM to set style="--i: 0|1|2..." on each
      // [data-list-item] so items can use it for staggered entrance
      // animations. Clones inherit the previous last item's --i, so we must
      // re-index after any mutation.
      container.querySelectorAll('[data-list-item]').forEach((el, i) => {
        ;(el as HTMLElement).style.setProperty('--i', String(i))
      })

      listMutated = true
      console.log(
        `[list-reconcile] ${listKey}: ${currentCount} items (target: ${targetCount})`,
      )
    }

    // Re-measure iframe height after list mutations so section grows/shrinks
    if (listMutated && doc) {
      requestAnimationFrame(() => {
        try {
          const section = doc.querySelector('section')
          const h = section
            ? section.getBoundingClientRect().height
            : Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
          if (h > 10 && h < 5000) setHeight(Math.ceil(h))
        } catch { /* ignore */ }
      })
    }

    // ── Per-field updates ──
    let needsSrcdocRebuild = false
    let modifiedHtml = html
    const cssVarOverrides: string[] = []

    for (const [key, rawValue] of Object.entries(schemaValues)) {
      // Skip meta/signal keys
      if (key.endsWith('_count') || key.endsWith('__add') || key.endsWith('__remove')) continue
      if (rawValue === undefined) continue

      // ── List item field? ──
      const listMatch = key.match(listItemPattern)
      if (listMatch) {
        const [, listKey, indexStr, fieldKey] = listMatch
        const index = parseInt(indexStr, 10)
        const listField = tSchema[listKey]
        if (!listField || !isListField(listField)) continue
        const itemField = listField.itemSchema[fieldKey]
        if (!itemField?.binding) continue

        // Find the nth list item element
        const listItems = doc?.querySelectorAll('[data-list-item]')
        const itemEl = listItems?.[index] as HTMLElement | undefined
        if (!itemEl) continue

        // Find the target element within this item. The model wildly varies
        // data-schema naming: camelCase (clientName), snake_case with numeric
        // suffix (client_name_1), or content-baked (image_willow_1). Normalize
        // both sides for matching.
        const normalize = (s: string) => s.toLowerCase().replace(/[_\-\s]+/g, '').replace(/\d+/g, '')
        const normKey = normalize(fieldKey)

        // ── Class bindings target the [data-list-item] WRAPPER itself,
        //    not a child element. Route through applyBinding with the
        //    item element as the scope so the wrapper-sentinel logic
        //    swaps classes on the right node. ──
        if (itemField.binding === 'class') {
          const target = itemField.target ?? '[data-list-item]'
          const applied = applyBinding(itemField as TabbedSchemaField, target, rawValue, itemEl)
          if (!applied && doc) {
            console.warn(
              `[schema-apply] List item class binding "${key}" — applyBinding returned false` +
              ` | target: "${target}" | classMap: ${JSON.stringify(itemField.classMap ?? null)}`
            )
          }
          continue
        }

        // ── Other bindings (textContent, attribute, cssVar) target a
        //    CHILD element of the item, found via [data-schema='${key}']
        //    with fuzzy fallback for naming drift. We still need the
        //    fuzzy match here because applyBinding's querySelector
        //    expects an exact target — the fuzzy match resolves the
        //    target string before delegation. ──
        let targetEl = itemEl.querySelector(`[data-schema='${fieldKey}']`) as HTMLElement | null
        let resolvedSelector = `[data-schema='${fieldKey}']`
        if (!targetEl) {
          // Scan all data-schema attributes in this item and find the best match
          const allSchemaEls = Array.from(itemEl.querySelectorAll('[data-schema]'))
          // Prefer elements whose normalized attr contains the normalized field key
          // or vice versa (handles "image" ↔ "image_willow", "clientName" ↔ "client_name")
          for (const el of allSchemaEls) {
            const attr = el.getAttribute('data-schema') || ''
            const normAttr = normalize(attr)
            if (normAttr === normKey || normAttr.includes(normKey) || normKey.includes(normAttr)) {
              targetEl = el as HTMLElement
              resolvedSelector = `[data-schema='${attr}']`
              break
            }
          }
        }

        if (targetEl) {
          const applied = applyBinding(
            itemField as TabbedSchemaField,
            // For cssVar bindings the target is a CSS property name on
            // :root, not a selector — pass through the field's own target.
            itemField.binding === 'cssVar' && itemField.target
              ? itemField.target
              : resolvedSelector,
            rawValue,
            itemEl,
          )
          if (!applied && doc) {
            console.warn(
              `[schema-apply] List item field "${key}" — applyBinding failed` +
              ` | binding: ${itemField.binding} | target: ${resolvedSelector}`
            )
          }
        } else if (doc) {
          const available = Array.from(itemEl.querySelectorAll('[data-schema]'))
            .map(el => el.getAttribute('data-schema')).join(', ')
          console.warn(
            `[schema-apply] List item field "${key}" — no matching element in item ${index}` +
            ` | looking for fieldKey: "${fieldKey}" | available data-schema: ${available || 'NONE'}`
          )
        }
        continue
      }

      // ── Flat field ──
      const field = tSchema[key]
      if (!field || isListField(field)) continue
      const f = field as TabbedSchemaField

      const value = rawValue
      const defaultStr = String(f.defaultValue)
      const newStr = String(value)
      if (defaultStr === newStr) continue

      let applied = false
      if (f.binding && f.target) {
        applied = applyBinding(f, f.target, value)
      }

      if (!applied) {
        console.warn(`[schema-apply] Legacy fallback for "${key}" | binding: ${f.binding || 'none'} | target: ${f.target || 'none'} | hasVar: ${f.target ? (html.includes('var(' + f.target + ')') || liveHtml.includes('var(' + f.target + ')')) : 'n/a'} | docReady: ${!!doc?.documentElement}`)
        // Only apply via CSS var override — never global string replace.
        // Global replace corrupted unrelated CSS values (e.g. changing grid
        // columns from 3 to 4 replaced every "3" in the HTML, and reverting
        // couldn't find the original value).
        if (f.cssProperty) {
          needsSrcdocRebuild = true
          cssVarOverrides.push(`${f.cssProperty}: ${newStr};`)
        }
      }
    }

    // Only rebuild srcdoc if some fields needed the legacy path
    if (needsSrcdocRebuild) {
      if (cssVarOverrides.length > 0) {
        const overrideStyle = `<style>:root { ${cssVarOverrides.join(' ')} }</style>`
        modifiedHtml = modifiedHtml.replace('</head>', overrideStyle + '</head>')
        if (!modifiedHtml.includes('</head>')) {
          modifiedHtml = overrideStyle + modifiedHtml
        }
      }

      const signature = JSON.stringify(schemaValues)
      if (signature !== appliedSchemaRef.current && Object.keys(schemaValues).length > 0) {
        appliedSchemaRef.current = signature
        iframe.srcdoc = wrapSrcdoc(modifiedHtml, palette, buttonPack)
      }
    }
  }, [isActive, schema, schemaValues, html, palette, buttonPack, loadCounter])

  // Section background for the padding fill area. Prefer the live theme bg
  // (passed from the parent when a section color theme is assigned); fall
  // back to parsing the HTML for legacy sections without a theme mapping.
  const sectionBg = React.useMemo(() => {
    if (themeBg) return themeBg
    const bgMatch = html.match(/background(?:-color)?\s*:\s*([^;"]+)/i)
    const raw = bgMatch?.[1]?.trim() || '#FFFFFF'
    // If the fixup replaced the bg with var(--schema-*), resolve from :root defaults
    if (raw.startsWith('var(')) {
      const varName = raw.match(/var\(([^)]+)\)/)?.[1]
      if (varName) {
        const rootMatch = html.match(new RegExp(`${varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*([^;]+)`))
        if (rootMatch) return rootMatch[1].trim()
      }
      return '#FFFFFF'
    }
    return raw
  }, [html, themeBg])

  // Cache container styles so they persist after editor dismissal
  const cachedStyles = useRef<import('./types/schema-extensions').ContainerStyles | null>(null)
  if (isActive && containerStyles) {
    cachedStyles.current = { ...containerStyles }
  }
  const appliedStyles = isActive ? containerStyles : cachedStyles.current

  const wrapperStyle: React.CSSProperties = {
    width: '100%',
    position: 'relative',
    background: sectionBg,
  }

  if (appliedStyles) {
    if (appliedStyles.paddingBlock > 0 || appliedStyles.paddingInline > 0) {
      wrapperStyle.padding = `${appliedStyles.paddingBlock}px ${appliedStyles.paddingInline}px`
    }
    const transform = buildContainerTransform(appliedStyles)
    if (transform !== 'none') wrapperStyle.transform = transform
    wrapperStyle.transformOrigin = anchorToTransformOrigin(appliedStyles.anchor)
  }

  // Iframe fades in after height is measured; FAB stays visible immediately
  const iframeOpacity = measured ? (appliedStyles && appliedStyles.opacity < 100 ? appliedStyles.opacity / 100 : 1) : 0

  return (
    <div
      ref={(el) => { observerRef.current = el; wrapperRef?.(el); (sectionRef as React.MutableRefObject<HTMLDivElement | null>).current = el }}
      className="inserted-section section-hover-zone"
      data-section-id={sectionId}
      data-inserted-section=""
      style={wrapperStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Section toolbar — sticky top-right, surfaces Edit Section,
          Ask Follow Up (re-enters Preview Mode), the placeholder tools,
          and Remove (deletes the section). Pinned within section bounds
          on scroll via the same .edit-section-fab-sticky CSS hook. */}
      {!isEditorOpen && !chatOpen && (
        <SectionToolbar
          onEditSection={() => { onSelect?.(sectionId) }}
          onAskFollowUp={() => { onAskFollowUp?.(sectionId) }}
          onDuplicate={(e) => spawnBlackConfetti(e)}
          onLike={(e) => spawnBlackConfetti(e)}
          onMoveUp={(e) => spawnBlackConfetti(e)}
          onMoveDown={(e) => spawnBlackConfetti(e)}
          onRemove={() => { onRemove?.(sectionId) }}
        />
      )}
      <iframe
        ref={ref}
        srcDoc={srcDoc}
        scrolling="no"
        style={{
          border: 'none',
          width: '100%',
          height,
          display: 'block',
          overflow: 'hidden',
          opacity: iframeOpacity,
          transition: 'opacity 0.3s ease',
        }}
        title="Generated section"
      />
      {/* Dismiss overlay — when editor is open, clicks bubble to canvas onDeselectBlock → dismisses panel */}
      {isEditorOpen && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, cursor: 'default' }} />
      )}
    </div>
  )
}

function ComponentPlaceholder() {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: '#d4a099',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <img
        src={ADRIENNE_PHOTO}
        alt=""
        style={{
          width: '150%',
          height: '150%',
          objectFit: 'cover',
          objectPosition: '55% 25%',
          display: 'block',
        }}
      />
    </div>
  )
}
// CACHE_BUST 1774664742

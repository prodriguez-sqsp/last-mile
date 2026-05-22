import React, { type CSSProperties, type ReactNode } from 'react'
import GenerateSectionDivider from '../GenerateSectionDivider'
import ToolboxDrawer from '../ToolboxDrawer'
import type { PipelinePhase } from '../../hooks/useIdeaGeneration'

/**
 * SeamRail — per-seam chrome for the Add Section / AI Orb / chat
 * lockup that sits between two adjacent sections.
 *
 * One <SeamRail /> renders for each seam discovered on the active
 * page (see useDiscoveredSeams). The component is identified by
 * `seamKey` — the composite `${pageId}::${aboveId}::${belowId}`
 * key that's also the FK for `insertedSections[].dividerKey` and
 * the key into the parent's `chatOpenKeys` set + dividerWrapperRefs
 * map. The seamKey is written verbatim to `data-divider` on the
 * wrapper element so CSS guards (e.g. PreviewMode's pointer-events
 * carve-out) can match the active seam.
 *
 * Architectural note (singleton-orb goal, plan §1.0.c): the plan
 * calls for ONE portaled orb instance global to the page, with
 * per-seam chatState lifted into a Map. This iteration keeps the
 * existing per-seam GSD mount (one <GenerateSectionDivider /> per
 * SeamRail) because (a) GSD's 8-state machine is currently local
 * to the instance and lifting it is a deeper refactor, and (b) the
 * multi-chat-open verification gate (open chat at two seams,
 * both stay open) is naturally satisfied when each seam owns its
 * chat state. The singleton orb is reachable in a follow-up phase
 * by moving chatState into a parent-owned Map<seamKey, ChatState>
 * and rendering a single <PersistentOrb /> whose anchor reads
 * `--gsd-active-anchor-x/y`. The CSS-var anchor protocol (1.0.d)
 * is the bridge.
 *
 * The closure-rich children (inserted-section list, carousel /
 * preview JSX) are constructed by the parent (SiteCanvas) and
 * passed in as ReactNodes (`insertedSectionsNode`, `gapContentNode`).
 * SeamRail owns the wrapper div, the edge-to-edge seam line, the
 * height-animated gap container, the GSD mount, and the
 * AddSection menu dropdown.
 */

export type SeamRailToolboxItem = {
  label: string
  action: () => void
  icon?: React.ReactNode
  border?: boolean
}

export interface SeamRailProps {
  /** Composite seam identity. `${pageId}::${aboveId}::${belowId}`. */
  seamKey: string
  /** Anchor coords for the GSD pill — top of the section below the
   *  seam, in viewport space. Comes from the parent's `seamAnchors`
   *  Map (React state, frame-stale during animation). Used as the
   *  fallback when `anchorVarPrefix` isn't set, and for the
   *  state-machine logic inside GSD. */
  anchor: { x: number; y: number } | null
  /** Optional CSS-var prefix that the GSD reads for sub-frame anchor
   *  freshness. Pass `'gsd-active'` when this seam is the live anchor
   *  target (activeSeamKey or keepOpenSeamKey); the parent's single
   *  rAF loop writes `--gsd-active-anchor-x/y` to document.body every
   *  frame while that's true. Leave undefined for non-active seams —
   *  their GSD falls back to the React `anchor` prop (1–2 frame lag,
   *  acceptable for idle closed-row hover affordance). */
  anchorVarPrefix?: string

  /** activeSeamKey === seamKey. Drives generation phase + gap
   *  exit animation gating. */
  isActive: boolean
  /** Whether this seam is in its "split sections apart" state —
   *  generating, ideas present, or held open via keepOpenSeamKey. */
  splitMode: boolean
  /** Whether the GSD chat at this seam is currently open. */
  chatOpen: boolean
  /** Whether PreviewMode is currently active at this seam. */
  isPreviewing: boolean
  /** Pipeline state for the active GSD. The parent now folds the
   *  clarifying/evaluator windows into these directly, so SeamRail
   *  forwards them verbatim to GSD without re-gating on `isActive`. */
  generating: boolean
  phase: PipelinePhase
  /** Forwarded to GSD: fires a parent-driven `thinking → reopening`
   *  trigger on the rising edge. Used to surface the follow-up pill
   *  once the gap has split open (clarifying or generating). */
  requestFollowupReopen?: boolean
  /** Forwarded to GSD: placeholder for the textarea in the externally
   *  reopened state (typically "Craft something else"). */
  followupPlaceholder?: string
  /** Forwarded to GSD: pin the pill open through click-outside / Esc,
   *  used while the clarifying-questions step is mounted in the gap. */
  suppressDismiss?: boolean
  /** Forwarded to GSD: parent-driven collapse signal. Used by the Raquel
   *  single-output flow to send the pill from `open-followup` (during
   *  the questionnaire) back to `thinking` once generation begins — a
   *  rising-edge-only trigger that lets the parent push the pill closed
   *  without firing a full 'cancelling' dismiss. */
  requestCollapse?: boolean
  /** Mouse-near-seam state (28px band) — drives the seam line opacity. */
  nearSeam: boolean
  /** Theme-swap dissolve fade applied to the wrapper. */
  dissolveStyle: CSSProperties
  /** Target height for the gap div when previewing — matches the
   *  measured iframe content height. */
  previewModeGapTarget: number
  /** Height of the gap div when in `splitMode` (generation / clarifying /
   *  ideas present). Defaults to 350. Bumped to ~420 by the parent during
   *  the clarifying-questions step on Raquel so the questionnaire fits
   *  with vertical centering + room for the chat pill at the seam. */
  splitModeHeight?: number
  /** Suppresses the height transition when paging variants. */
  gapSnapMode: boolean

  /** Inserted sections that anchor to this seam, pre-rendered by the
   *  parent (filter by `dividerKey === seamKey`). */
  insertedSectionsNode: ReactNode
  /** Content rendered inside the height-animated gap div — typically
   *  IdeaCarousel or PreviewMode, both constructed by the parent
   *  because they close over many state slices. May include null
   *  when the seam isn't generating/previewing. */
  gapContentNode: ReactNode

  /** Scrim layers rendered above/below the wrapper when chat is open
   *  at this seam AND it's not the active generation seam. The parent
   *  constructs them (the scrim implementations live in App.tsx). */
  blurScrim?: ReactNode
  suggestionRow?: ReactNode

  /** Registers the wrapper element into the parent's
   *  dividerWrapperRefs map (or removes on unmount). */
  setWrapperRef: (el: HTMLDivElement | null) => void

  /** GSD callbacks. */
  onPromptSubmit: (prompt: string) => void
  onAddSectionClick: (e: React.MouseEvent) => void
  onChatOpenChange: (open: boolean) => void
  attachMenuItems?: SeamRailToolboxItem[]

  /** AddSection menu dropdown — appears anchored to the chat-input
   *  plus button when the user clicks it. Mount is gated on
   *  `showAddSectionMenu` (= addSectionMenuSeamKey === seamKey). */
  showAddSectionMenu: boolean
  addSectionMenuAnchorX?: number
  addSectionMenuAnchorY?: number
  isAddSectionMenuExiting?: boolean
  addSectionMenuItems?: SeamRailToolboxItem[]
  onAddSectionMenuClose?: () => void
}

export default function SeamRail({
  seamKey,
  anchor,
  anchorVarPrefix,
  isActive,
  splitMode,
  chatOpen: _chatOpen,
  isPreviewing,
  generating,
  phase,
  requestFollowupReopen,
  followupPlaceholder,
  suppressDismiss,
  requestCollapse,
  nearSeam,
  dissolveStyle,
  previewModeGapTarget,
  splitModeHeight = 350,
  gapSnapMode,
  insertedSectionsNode,
  gapContentNode,
  blurScrim,
  suggestionRow,
  setWrapperRef,
  onPromptSubmit,
  onAddSectionClick,
  onChatOpenChange,
  attachMenuItems,
  showAddSectionMenu,
  addSectionMenuAnchorX,
  addSectionMenuAnchorY,
  isAddSectionMenuExiting,
  addSectionMenuItems,
  onAddSectionMenuClose,
}: SeamRailProps) {
  // Read the wrapper rect for the AddSection menu's relative positioning
  // — must be measured every render so the menu re-anchors if the seam
  // moves (scroll, layout shift). The `wrapperEl` ref is the same node
  // we hand to the parent via setWrapperRef; we look it up by
  // `[data-divider="${seamKey}"]` rather than retain our own ref so the
  // parent-owned map stays the single source of truth.
  const wrapperRect =
    showAddSectionMenu && typeof document !== 'undefined'
      ? document
          .querySelector<HTMLElement>(`[data-divider="${CSS.escape(seamKey)}"]`)
          ?.getBoundingClientRect() ?? null
      : null
  const menuLeft =
    wrapperRect && addSectionMenuAnchorX != null
      ? addSectionMenuAnchorX - wrapperRect.left
      : '50%'
  const menuTop =
    wrapperRect && addSectionMenuAnchorY != null
      ? addSectionMenuAnchorY - wrapperRect.top
      : 0

  return (
    <>
      {insertedSectionsNode}
      {blurScrim}
      <div
        ref={setWrapperRef}
        data-divider={seamKey}
        data-state={splitMode ? 'generating' : 'idle'}
        style={{ position: 'relative', zIndex: 50, ...dissolveStyle }}
      >
        {/* Edge-to-edge seam line — matches the SectionWrapper hover
            outline. 3px so it reads cleanly when the section above
            isn't actively hovered (and therefore not contributing its
            own outline at the same y). Centered on the seam (translated
            up half its height) so the line sits ON the seam rather than
            below it, matching the hover stroke's perceived position. */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 3,
            transform: 'translateY(-50%)',
            background: '#0072f0',
            opacity: nearSeam ? 1 : 0,
            transition: 'opacity 160ms cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
        <div>
          <div
            style={{
              height: isPreviewing ? previewModeGapTarget : splitMode ? splitModeHeight : 0,
              overflow: 'hidden',
              position: 'relative',
              // Paint the scrim tint on the gap itself, NOT only on the
              // carousel that sits inside it. On ESC the carousel unmounts
              // at t=450 (after the staggered card exit) while the gap is
              // still collapsing 350→0 over 400ms. If only the carousel
              // carries the tint, the gap flashes white during that 400ms
              // window. Anchoring `--scrim-bg` on the gap container keeps
              // the tint stable through the full collapse and through
              // PreviewMode (whose iframe overlays the full gap anyway).
              background: 'var(--scrim-bg, #fdf6f6)',
              transition: gapSnapMode
                ? 'none'
                : 'height 400ms cubic-bezier(0.25, 0.1, 0.25, 1)',
            }}
          >
            {gapContentNode}
          </div>
          <GenerateSectionDivider
            generating={generating}
            phase={phase}
            requestFollowupReopen={requestFollowupReopen}
            followupPlaceholder={followupPlaceholder}
            suppressDismiss={suppressDismiss}
            requestCollapse={requestCollapse}
            anchor={anchor}
            anchorVarPrefix={anchorVarPrefix}
            closedProximityThreshold={22}
            onChatOpenChange={onChatOpenChange}
            onPromptSubmit={onPromptSubmit}
            onAddSectionClick={onAddSectionClick}
            attachMenuItems={attachMenuItems}
          />
        </div>
        {suggestionRow}
        {showAddSectionMenu && addSectionMenuItems && onAddSectionMenuClose && (
          <div
            style={{
              position: 'absolute',
              left: menuLeft,
              top: menuTop,
              transform: 'translateX(-50%) translateY(calc(-100% + 3px))',
              zIndex: 99998,
            }}
          >
            <ToolboxDrawer
              isExiting={isAddSectionMenuExiting}
              label="Add to prompt"
              items={addSectionMenuItems}
              onClose={onAddSectionMenuClose}
              origin="bottom"
              style={{ position: 'relative', top: 'auto', right: 'auto' }}
            />
          </div>
        )}
      </div>
    </>
  )
}

import type { IdeaItem } from '../../hooks/useIdeaGeneration'

// Re-exported so callers don't need a deep import.
export type { IdeaItem }

export interface CommentTarget {
  selector: string
  // Host viewport rect (used to anchor the comment modal, which is
  // position:fixed at the host document level).
  rect: { top: number; left: number; width: number; height: number }
  // Iframe-internal rect (used as the initial pin position — pin is
  // rendered as `position: absolute` inside the morph container, where
  // iframe-internal coords directly equal absolute positioning coords).
  iframeInternalRect: { top: number; left: number; width: number; height: number }
  tagName: string
  textContent: string
  className: string
  label: string
  schemaField: string | null
  // Cursor position at the moment of element-click, in HOST viewport
  // coords (iframe-internal coords + iframe.getBoundingClientRect()
  // offset). Comment modal positions near this point so it feels
  // attached to the cursor rather than to the element's center.
  // Optional so edit-existing-annotation paths (which re-open the
  // modal from a pin tap, not a fresh click) still work.
  clickPoint?: { x: number; y: number }
}

export interface Annotation {
  id: string
  number: number
  target: CommentTarget
  comment: string
}

export interface PreviewState {
  dividerIndex: number
  position: number
  annotations: Annotation[]
  cardRect: { top: number; left: number; width: number; height: number } | null
  // The GenerateSectionDivider's chat-pill rect captured at click time —
  // used as the start point of the pill's FLIP morph from the divider seam
  // to the docked bottom-chrome position. Lets the same pill component
  // appear to "follow the user" across generation → preview.
  pillStartRect: { top: number; left: number; width: number; height: number } | null
  // True when the user has triggered All Variants — PreviewMode runs the
  // reverse morph and the parent unmounts on onExitComplete.
  exiting: boolean
  // Optional: when "Ask Follow Up" is invoked from a committed inserted
  // section's toolbar, the section's content is wrapped in a synthetic
  // IdeaItem and stuffed here. PreviewMode uses this directly instead of
  // looking up in the live ideas[] array (which is empty post-commit).
  // The committed section's id is preserved on the idea so an "Add to
  // Page" from this preview can update-in-place rather than insert a
  // duplicate.
  injectedIdea?: IdeaItem
  // Optional: snapshot of the original variants archived at commit time,
  // hydrated on Ask Follow Up re-entry so the carousel's Prev/Next still
  // works after Add to Page cleared the live ideas[] array. When present,
  // the carousel reads from these instead of ideas[].
  injectedVariants?: IdeaItem[]
}

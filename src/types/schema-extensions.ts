import type { SchemaField } from 'site-builder-foundation'

/**
 * Extended schema field with tab assignment and DOM binding metadata.
 *
 * `tab` determines which panel a control appears in:
 * - 'content': Content tab — text, images, toggles
 * - 'design': Design tab — colors, sizes, section theme, typography level
 *
 * `binding` + `target` define how the editor updates the iframe DOM directly
 * without rebuilding srcdoc (no flash):
 * - 'cssVar': doc.documentElement.style.setProperty(target, value + unit)
 * - 'textContent': doc.querySelector(target).textContent = value
 * - 'attribute': doc.querySelector(target).setAttribute(attribute, value)
 *
 * `role` captures design rationale from the AI generation pass.
 *
 * `cssProperty` is kept for legacy fallback (pre-binding sections).
 */
export type TabbedSchemaField = SchemaField & {
  tab?: 'content' | 'design'
  cssProperty?: string           // legacy — kept for fallback
  binding?: 'cssVar' | 'textContent' | 'attribute' | 'class'
  target?: string                // CSS property name or querySelector
  attribute?: string             // for binding: 'attribute' (e.g. 'src', 'data-section-theme', 'class')
  unit?: string                  // for numbers (e.g. 'px', 'vw', 'rem')
  role?: string                  // design rationale from intent brief
  options?: string[]             // for select-type fields (themes, typography levels, button tiers)

  // ── ProUIforBots schema-first extensions (schema-contract.md) ──
  /** Locality of control — groups fields by component in the editor.
   *  E.g. 'input', 'button', 'heading'. Fields without a component are
   *  rendered in the section-level group. */
  component?: string
  /** Semantic color role for type: 'color' fields. Drives the color
   *  picker's swatch highlights and reinforces theme-token usage. */
  colorRole?: 'heading' | 'body' | 'accent' | 'background' | 'muted' | 'border'
  /** Optional/additive capability — rendered behind a [+] add-property
   *  affordance. The field only appears once activated by the user. */
  optional?: boolean
  /** Progressive precision — signals that the control has a preset row
   *  and expandable primitives (e.g. a size scale that unlocks raw px). */
  expandable?: boolean
  /** For binding: 'class' on select fields — maps each option value to
   *  the CSS class to apply to the target element. An empty string
   *  means "no class" for that option (remove all mapped classes). */
  classMap?: Record<string, string>
}

/** A field definition within a list item template. Same shape as TabbedSchemaField. */
export type ListItemField = TabbedSchemaField

/** A list field that models repeated items (portfolio grids, team lists, galleries). */
export interface TabbedListSchemaField {
  type: 'list'
  label: string
  tab?: 'content' | 'design'
  itemSchema: Record<string, ListItemField>
  defaultCount: number
}

/** Union of scalar fields and list fields. */
export type AnySchemaField = TabbedSchemaField | TabbedListSchemaField

/** Type guard for list fields. */
export function isListField(field: AnySchemaField): field is TabbedListSchemaField {
  return field.type === 'list'
}

export type TabbedComponentSchema = Record<string, AnySchemaField>

/**
 * Evergreen container styles applied to ALL code blocks.
 * These are not part of the component schema — they control
 * the wrapper element's layout and transforms.
 */
export interface ContainerStyles {
  paddingBlock: number
  paddingInline: number
  opacity: number
  rotate: number
  scale: number
  skewX: number
  skewY: number
  offsetX: number
  offsetY: number
  anchor: AnchorPosition
  transformMode: '2d' | '3d'
}

export type AnchorPosition =
  | 'top-left' | 'top-center' | 'top-right'
  | 'center-left' | 'center' | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right'

export const DEFAULT_CONTAINER_STYLES: ContainerStyles = {
  paddingBlock: 0,
  paddingInline: 0,
  opacity: 100,
  rotate: 0,
  scale: 100,
  skewX: 0,
  skewY: 0,
  offsetX: 0,
  offsetY: 0,
  anchor: 'center',
  transformMode: '2d',
}

/**
 * Maps an AnchorPosition to a CSS transform-origin value.
 */
export function anchorToTransformOrigin(anchor: AnchorPosition): string {
  const map: Record<AnchorPosition, string> = {
    'top-left': 'top left',
    'top-center': 'top center',
    'top-right': 'top right',
    'center-left': 'center left',
    'center': 'center',
    'center-right': 'center right',
    'bottom-left': 'bottom left',
    'bottom-center': 'bottom center',
    'bottom-right': 'bottom right',
  }
  return map[anchor]
}

/**
 * Builds CSS transform string from container styles.
 */
export function buildContainerTransform(styles: ContainerStyles): string {
  const parts: string[] = []
  if (styles.offsetX !== 0 || styles.offsetY !== 0) {
    parts.push(`translate(${styles.offsetX}px, ${styles.offsetY}px)`)
  }
  if (styles.rotate !== 0) {
    parts.push(`rotate(${styles.rotate}deg)`)
  }
  if (styles.scale !== 100) {
    parts.push(`scale(${styles.scale / 100})`)
  }
  if (styles.skewX !== 0 || styles.skewY !== 0) {
    parts.push(`skew(${styles.skewX}deg, ${styles.skewY}deg)`)
  }
  return parts.length ? parts.join(' ') : 'none'
}

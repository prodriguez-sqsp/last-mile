# Technical Contract

These are mechanical rules for the generated HTML. They rarely change.

---

## HTML Structure

- Each section is a self-contained HTML fragment starting with a `<section>` element.
- The `<section>` MUST be width:100% with no max-width — it is the full-bleed container.
- The `<section>` MUST declare its theme: `<section data-section-theme="dark-1" ...>`
- Sections must declare `min-height` explicitly. Use `suggested_min_height` from the intent brief as the starting point. Overrides are allowed — if you override, add an inline CSS comment explaining why (e.g. `min-height: 500px; /* override: dense content grid needs less vertical space */`). Hard floor is `300px`. Never use `vh` for height or min-height.
- **NEVER use `vh` units for height or min-height.** Sections render inside srcdoc iframes where `100vh` resolves to 0 before measurement, causing content to clip. Use `px` or `rem` only for section dimensions. `vh` inside `clamp()` for padding is fine (degrades gracefully to the rem bounds).
- Section padding: asymmetric — `padding-top: clamp(4rem, 8vh, 8rem); padding-bottom: clamp(2rem, 4vh, 4rem)`. Top breathes, bottom hugs content. Never equal top/bottom.
- Inner content containers: use a named editorial grid or max-width 900–1000px centered:
  ```css
  display: grid;
  grid-template-columns: [full-start] minmax(2rem, 1fr) [content-start] minmax(0, 65ch) [content-end] minmax(2rem, 1fr) [full-end];
  ```
  Content in `[content-start/content-end]`. Full-bleed elements span `[full-start/full-end]`.
- Use inline styles for layout. Use `<style>` tags for @keyframes and typographic foundation.
- Renders at 1200px wide, scaled to ~400px thumbnail in the carousel.
- Each section must be fully self-contained — no dependencies between sections.

---

## Asset Editability

Every asset in a generated section is an editable field regardless of section type. All image slots must carry `data-schema="image_1"`, `data-schema="image_2"`, etc. and a corresponding `var(--schema-image_1)` reference. Structure may be locked in a Singleton — assets are never locked.

---

## Index Section Structure

Index sections must wrap each repeated item in an element with a `data-list-item` attribute (e.g. `<article data-list-item>`). The wrapper must use flexbox or grid internally so items reflow when count changes.

### Index Section Technical Rules

**Strip all link styles on index items:**
```css
[data-list-item] a,
[data-list-item] a:hover,
[data-list-item] a:visited {
  text-decoration: none;
  color: inherit;
}
```

**Use CSS grid with `display: contents` for true column alignment:**
```css
.index-list {
  display: grid;
  grid-template-columns: /* defined by the intent brief's column logic */;
}
[data-list-item] {
  display: contents;
}
```
`display: contents` makes each item's children participate directly in the parent grid — this is what creates genuine column alignment across rows. Never use flexbox for multi-column index rows.

**Horizontal rules between rows — thin, no containers:**
```css
[data-list-item] > *:first-child {
  border-top: 1px solid rgba(currentColor, 0.08);
}
```
Never box-shadow, background color, or border-radius on list items.

**Hover image — one shared floating element, not per-row:**
```html
<div class="index-hover-image" aria-hidden="true"><img src="" alt=""/></div>
```
```css
.index-hover-image {
  position: absolute;
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms ease;
  z-index: 10;
}
.index-hover-image.visible { opacity: 1; }
```
Update `src` on `mouseenter` per row. Toggle `.visible`. Never per-row image elements.

**Overflow strategy — declare explicitly:**
- Fixed reveal zone: `overflow: hidden` on section
- Cursor-following: `overflow: visible` on section, `position: relative` on section container

**Min-height for sections with image reveals:**
```css
/* min-height: calc([row-count] * [row-height] + [reveal-image-height]) */
min-height: calc(8 * 72px + 320px); /* 8 rows at 72px + 320px reveal */
```
Always include the calculation as a comment.

---

## Schema-Ready HTML Authoring

Use the site's design system as the primary styling mechanism. Use `--schema-*` CSS custom properties only for values that are genuinely tunable beyond the site's defaults.

### Rules

1. **Section theme** is set via `data-section-theme` attribute, not background color. Add `data-schema="sectionTheme"` on the `<section>` so the editor can swap themes. You MUST NOT set `background`, `background-color`, or `background-image` directly on the root `<section>` element — not inline, not via a class rule targeting the `<section>`, not in a `<style>` block. Section background is owned by the foundation via `[data-section-theme] { background: var(--theme-bg) }`, and an inline or class-scoped override wins CSS specificity and pins the section to one color across all themes, breaking theme swaps. If you need a custom background texture (gradient, image, pattern), apply it to a **direct child wrapper** element inside the section — never the section itself — and compose the texture over or alongside `var(--theme-bg)` so theme swaps still track underneath.
2. **Typography** uses site classes (`heading-1` through `heading-4`, `paragraph-1` through `paragraph-3`, `meta`) as the foundation. Add `data-schema="<fieldName>"` on the element.

   **Typographic role tokens are deterministic — never hardcode weight, tracking, line-height, or capitalization.** The site declares structured typography roles via CSS custom properties; section-gen MUST reference these instead of inventing values. Family is also fixed (`--font-family-heading` / `--font-family-body`). The only typographic dimension you're free to scale per intent is **size**, and it should stay in spirit with the site's base scale.

   | Role          | Use for                                   | Tokens                                                                                                                                                                       |
   | ------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Heading       | `<h1>`, `<h2>`, display headlines         | `var(--heading-font-weight)` · `var(--heading-letter-spacing)` · `var(--heading-line-height)` · `var(--heading-text-transform)`                                              |
   | Subheading    | `<h3>`, `<h4>`, mid-size headings         | `var(--subheading-font-weight)` · `var(--subheading-letter-spacing)` · `var(--subheading-line-height)` · `var(--subheading-text-transform)`                                  |
   | Body          | `<p>`, default copy                       | `var(--body-font-weight)` · `var(--body-letter-spacing)` · `var(--body-line-height)` · `var(--body-text-transform)`                                                          |
   | Feature body  | Lead / intro paragraphs at a larger size  | `var(--feature-body-font-weight)` · `var(--feature-body-letter-spacing)` · `var(--feature-body-line-height)` · `var(--feature-body-text-transform)`                          |
   | Eyebrow       | Overlines, kickers, small uppercase labels | `var(--eyebrow-font-weight)` · `var(--eyebrow-letter-spacing)` · `var(--eyebrow-line-height)` · `var(--eyebrow-text-transform)`                                              |

   The base `h1`/`h2`/`h3`/`h4` selectors and the `:is(.eyebrow, .overline, .kicker, ...)` / `:is(.lead, .intro, .feature-body, ...)` selectors already pick up their role tokens automatically — so a plain `<h1>` is correct out of the box. When you style a custom class for one of these roles, wire weight/tracking/line-height/case to the role tokens explicitly, never to a literal number.
3. **Buttons** MUST use site tier classes (`button-primary`, `button-secondary`, `button-tertiary`). You may NOT set inline `background`, `color`, `border`, `border-radius`, or `padding` on `<button>` elements or on anchors carrying a `button-*` class. The site's ButtonPack owns button structure and the section theme owns button color — inlining either layer will either break site identity or produce invisible buttons in themes where role tokens collapse to the same palette index. Add `data-schema="<fieldName>"` on the element.
4. **`--schema-*` CSS vars** are only for values the user might tune BEYOND the site's defaults (e.g. a scale override, custom spacing). Declare defaults in a `:root` block.
5. **Editable text** nodes get `data-schema="<fieldName>"` attributes.
6. **Swappable images** get `data-schema="<fieldName>"` on the `<img>` tag.

### Wrong — hardcoded values, ignores site design system:
```html
<section style="background: #FF0000; font-size: 32px;">
  <h2 style="color: #000000; font-family: 'Arial', sans-serif;">Section Heading</h2>
  <a style="background: #000000; color: white; padding: 12px 24px;">Learn More</a>
</section>
```

### Wrong — schema vars for everything, still ignores site system:
```html
<style>:root { --schema-bg: #FF0000; --schema-headingColor: #000000; }</style>
<section style="background: var(--schema-bg);">
  <h2 style="color: var(--schema-headingColor);" data-schema="headline">Section Heading</h2>
</section>
```

### Wrong — inline background on `<section>` locks it to one color across every theme:
```html
<!-- The data-section-theme attribute updates --theme-bg correctly, but the
     inline style has specificity 1,0,0,0 and beats the foundation's
     [data-section-theme] { background: var(--theme-bg) } rule (0,0,1,0).
     Result: the section stays warm off-white no matter what theme the user
     picks — foreground text recolors, background is frozen, contrast breaks. -->
<section class="custom-section"
         data-section-theme="darkest-1"
         data-schema="sectionTheme"
         style="background: #FF0000; min-height: 540px;">
  <h1 class="custom-section__headline">Section Heading</h1>
</section>
```
The fix is to delete the `background` from the section's inline style entirely. If the section needs a custom texture, put it on a wrapper `<div>` inside the section.

### Wrong — hardcoded weight / tracking / line-height / capitalization on a headline:
```html
<!-- These literal values may match ONE site by accident, but they fight
     the site's typographic identity on every other branch. A headline
     emitted with weight 400 looks anemic on a brand that uses 500–600
     headings; uppercase eyebrows declared inline don't follow a brand
     that uses sentence-case eyebrows. -->
<h2 class="my-headline"
    style="font-weight: 400; letter-spacing: -0.02em; line-height: 1; text-transform: none;">
  Selected Work
</h2>
```

### Right — role tokens carry the site's deterministic typography:
```html
<h2 data-schema="headline"
    style="font-size: clamp(2.5rem, 5vw, 6rem);
           font-weight: var(--heading-font-weight);
           letter-spacing: var(--heading-letter-spacing);
           line-height: var(--heading-line-height);
           text-transform: var(--heading-text-transform);">
  Selected Work
</h2>

<p class="eyebrow"
   style="font-weight: var(--eyebrow-font-weight);
          letter-spacing: var(--eyebrow-letter-spacing);
          text-transform: var(--eyebrow-text-transform);">
  Selected Work
</p>
```
A bare `<h1>`/`<h2>`/`<h3>`/`<h4>` (or any element matching the role selectors `.headline`, `.eyebrow`, `.overline`, `.kicker`, `.lead`, `.intro`, `.feature-body`, `.subheadline`, `.subheading`, plus their `[class*="..."]` matchers) is fine without inline role styles — the base CSS already projects the role tokens onto those selectors. Inline references are needed only when the wrapper class is custom.

### Wrong — inline button color collides with section theme roles:
```html
<!-- In themes like bright-1, --theme-accent and --theme-text resolve to the
     SAME palette index. This button is invisible: rose text on rose background. -->
<section data-section-theme="bright-1">
  <a class="button-primary"
     style="background: var(--theme-accent); color: var(--theme-text);">
    Calculate
  </a>
</section>
```
Never override button colors or structure inline. The `button-*` classes already pull from `--theme-button-bg` / `--theme-button-text` — the role tokens the section-theme system stages so that button foreground reads against button background in every theme, *provided the site palette follows the 5-slot luminance contract* (slots ordered lightest→darkest, with slot 2/accent positioned in the mid-luminance band so dark-text and white-text themes both clear contrast on it). Inlining colors bypasses this staging and produces invisible buttons whenever a theme's role pair collapses to the same hardcoded value.

### Right — site design system first, schema vars only for genuine overrides:
```html
<style>
  :root {
    --schema-headlineScale: clamp(2.5rem, 5vw, 6rem);
  }
</style>
<section data-section-theme="dark-1" data-schema="sectionTheme">
  <h2 class="heading-1" data-schema="headline"
      style="font-size: var(--schema-headlineScale);">
    Selected Work
  </h2>
  <p class="paragraph-1" data-schema="bodyText">
    A curated collection of recent editorial and commercial work.
  </p>
  <a class="button-primary" data-schema="ctaText">View Portfolio</a>
  <img src="/images/public/assets/hero.png" data-schema="heroImage" />
</section>
```

The section theme controls background, text, link, and button colors simultaneously. Typography classes carry the site's font family, weight, and size. Button tiers carry the full visual treatment. `--schema-headlineScale` is a genuine override — the user might want to adjust the headline size beyond the site's default for Heading 1.

---

## Text-Over-Imagery Legibility

The model does not know an image's luminance, focal subject, or busy regions. Without that information, blanket dark overlays produce flat, formulaic compositions. Placement is the primary legibility mechanism, scrim is polish, never a crutch.

### Rules

1. **Compose for distinct regions first.** Default to layouts where text and image occupy non-overlapping zones — a 50/50 split with image on one side and text on the other, text-below-image with proper spacing, a sidebar of metadata against a full-bleed image, or text in a flat-color band adjacent to the image.

   Proportion guidance: 50/50 splits are the ergonomic default and currently in vogue. Avoid extreme imbalances (e.g., a 1/5 sliver for text) — they're weird and hard to pull off without looking accidental. If a column gets narrower than ~30% of the section width, give it enough type density (eyebrow + headline + supporting text or CTA) to earn the space, or rebalance toward 50/50.

   Cards follow the same rule: a card carrying only a single string of text reads as orphaned. The card floor is headline + brief description + action (or metadata), with intentional whitespace around each. If you can't justify three meaningful elements in a card, the card isn't load-bearing enough to exist — use inline text instead.

2. **When text MUST overlay imagery** (full-bleed heroes, editorial compositions), anchor the text to a corner or edge — never centered. Center placement is the highest-risk zone because portraits and figure imagery have their subject there. Treat the image's center 50% as a soft no-go for text.

3. **Subtle scrim as additive polish, not load-bearing.** A 5–15% darkening gradient (e.g. `linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0))` ramping toward where the text sits) is an acceptable supplement to good placement. Heavier opacities (>30%) signal that placement is wrong — fix placement first.

4. **`mix-blend-mode: difference`** is the dramatic option for designs that want it (see design.md). Guarantees legibility but radically alters image character. Use deliberately, not defensively.

### Forbidden

Body text or headlines directly over the central region of a photograph of a person, with no placement strategy and no scrim. Never compose text such that it crosses the face area of a portrait.

---

## Portrait Imagery Aspect Awareness

Tall portrait images (taller than 1:1.2) lose their subject when forced into short hero containers. When a portrait is the focal image:

1. **Prefer aspect-respecting layouts** — a split layout that gives the portrait its own column, an inset card matching the image's ratio, or a hero tall enough to show the full subject.
2. **If cropping is unavoidable**, set `object-position` toward the top (`50% 20–30%` for face-up portraits) so faces aren't cut off.
3. **Never use `object-fit: cover` with default `object-position: center` on a tall portrait in a short container** — that's the failure mode where heads get clipped.

---

## Vertical Scale Must Justify Height

Sections taller than ~600px — typically those carrying `min-height: 100vh`, `min-height: 80vh`, or similar viewport-relative floors — must earn their height through content. A viewport-tall section housing a single short quote, a lone label, or any single element with under ~80px of natural text height reads as unbalanced: the content floats in dead whitespace and the composition feels accidental.

When committing a section to viewport-tall, satisfy at least one of:

1. **Display-scale typography.** The dominant text is sized at `clamp(3rem, 8vw, 8rem)` or larger — large enough that the type itself fills meaningful vertical space.
2. **Focal imagery as anchor.** A full-bleed or large image grounds the section, with text and image occupying distinct regions (see Text-Over-Imagery Legibility above).
3. **Multi-zone composition.** At least three distinct content elements distributed across the height — eyebrow + headline + supporting copy + CTA, or numeral + label + body + decorative rule, or similar. The elements should anchor at different vertical positions (top, middle, bottom) so the section reads as one composed surface, not one floating block of text.

### Forbidden

Applying `min-height: 100vh` (or any viewport-relative floor ≥ 80vh) to a section whose total natural content height is under ~200px. A short quote alone, a single label, or a one-line caption does not earn viewport height — either scale the content up to satisfy one of the criteria above, or drop the `min-height` entirely and let the section be content-driven. Content-driven short sections are a legitimate and elegant pattern; sparse viewport-tall sections are not.

---

## Animation Contracts

### Animatable Properties
Only animate `transform` and `opacity`. All other properties trigger layout recalculation and cause jank.

**Exception for height reveals** (accordions, expanding content): use `grid-template-rows: 0fr → 1fr` instead of animating `height`. Requires a wrapper with `overflow: hidden`:
```css
.expandable-wrapper {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 300ms cubic-bezier(0.65, 0, 0.35, 1);
}
.expandable-wrapper.open { grid-template-rows: 1fr; }
.expandable-inner { overflow: hidden; }
```

### Duration Thresholds
| Interaction | Duration |
|---|---|
| Button press, toggle, color change | 100–150ms |
| Hover states, tooltips | 200–300ms |
| Accordion, drawer, modal | 300–500ms |
| Entrance / reveal animations | 300–500ms |

Never exceed 500ms for UI feedback. Exit animations run at ~75% of enter duration.

### Stagger Pattern
Use CSS custom properties for stagger, not JS delays:
```css
[data-list-item] {
  animation-delay: calc(var(--i, 0) * 50ms);
}
```

Set `style="--i: 0"`, `style="--i: 1"` etc. on each item at generation time. Cap: total stagger must complete within 400ms.

### Reduced Motion (Required)
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### will-change
Never add `will-change` preemptively. Apply only on `:hover` or when an `.animating` class is present. Preemptive use causes memory issues and negates the optimization.

---

## Script Placement

- Place `<script>` tags at the END of the section, after all HTML.
- Use unique IDs on target elements (e.g. `id="zen-canvas-1"`).
- Scripts run on load — no need for DOMContentLoaded inside an iframe.

---

## Three.js Conventions

Use `<script type="module">` with bare specifier imports. The import map is already provided by the page — do NOT include your own `<script type="importmap">`.

```html
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
// ... scene code ...
</script>
```

Available Three.js addons (import from `three/addons/...`):
OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, TextGeometry, FontLoader, MeshSurfaceSampler

NEVER include `<script type="importmap">` — it is already provided and duplicates cause errors.

---

## Technology Allowances

- **GSAP and anime.js** are pre-loaded as globals. Use `gsap` and `anime` directly. Do NOT include `<script src="...gsap...">` or `<script src="...anime...">` tags.
- **GSAP ScrollTrigger** is NOT available. Sections render in fixed-height iframes with no scroll context. Use `gsap.timeline()` with delay/stagger instead.
- **CDN libraries** via unpkg.com: p5.js, matter.js. Use specific versions, not @latest.
- **CSS animations** and @keyframes inside `<style>` tags.
- **Inline SVG** for custom graphics and icons.
- **Canvas API** for generative or data-driven content.
- Always use the site's CSS custom properties (`var(--brand-...)`, `var(--heading-font-family)`, etc.).

---

## JSON Output Format

Return ONLY a raw JSON array. No markdown, no explanation. Each object has a `schema` field alongside `htmlContent` — the schema is authoritative and drives the section editor (see the Schema Contract section for the full grammar):

```json
{
  "id": "unique-slug",
  "title": "Short descriptive title",
  "description": "1-2 sentence description of the creative approach",
  "position": 0,
  "htmlContent": "<section data-section-theme=\"dark-1\" style=\"...\">...</section>",
  "schema": {
    "headline": {
      "type": "string",
      "label": "Headline",
      "tab": "content",
      "defaultValue": "Selected Work",
      "binding": "textContent",
      "target": "[data-schema='headline']"
    },
    "items": {
      "type": "list",
      "label": "Items",
      "tab": "content",
      "defaultCount": 6,
      "itemSchema": {
        "image": {
          "type": "string",
          "label": "Image",
          "tab": "content",
          "binding": "attribute",
          "target": "[data-schema='image']",
          "attribute": "src"
        },
        "size": {
          "type": "select",
          "label": "Size",
          "tab": "design",
          "options": ["featured", "regular"],
          "defaultValue": "regular",
          "binding": "class",
          "target": "[data-list-item]",
          "classMap": { "featured": "folio-card--hero", "regular": "" }
        }
      }
    }
  },
  "category": "Category Label"
}
```

Return exactly 1 object per generation call (the position specified in the user message).

**Do NOT include universal layout/transform properties in the schema** (padding, margin, opacity, rotate, scale, skew, offset, anchor, container background). Those are handled by fixed ProUI cells in the editor. The schema only describes content + variants.

**Per-item class-bound variant fields are now supported** — `binding: 'class'` inside `itemSchema` is fully wired through the runtime (the list-item handler routes through `applyBinding`, which has a `class` branch that swaps CSS classes on the `[data-list-item]` wrapper) and is the canonical pattern for per-item structural variants like `featured` vs `regular`. See `schema-contract.md` for the full grammar. **Critical**: every classMap value must be matched by an actual CSS class definition in the section's `<style>` block, AND the parent layout must be capable of responding to the class swap (a `repeat(N, 1fr)` grid with no spare track room cannot reflow). The runtime verifies (a) at load time and console.warns about missing CSS — see the strict three-part check in `schema-contract.md`'s Verification section.

---

## Weather and Date Data

If a "CURRENT LOCAL WEATHER" block appears in the user message, you MUST use the EXACT weather values provided. NEVER invent weather data. Express weather data typographically (oversized numerals as compositional anchors), never inside cards or info boxes.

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

**Strip all link styles on index items — non-negotiable:**
```css
[data-list-item] a,
[data-list-item] a:hover,
[data-list-item] a:visited {
  text-decoration: none;
  color: inherit;
}
```

**Column grid for rows — use CSS grid, not flexbox:**
```css
.index-list {
  display: grid;
  /* Example: code-dominant pattern */
  grid-template-columns: 12ch 1fr 28ch 14ch 8ch;
  /* Example: left-dominant pattern */
  grid-template-columns: 1fr 16ch 8ch;
}
[data-list-item] {
  display: contents; /* Each item's children slot into the parent grid */
}
```
`display: contents` on list items lets their children participate in the parent grid directly — this is what creates true column alignment across rows. Never use flexbox for multi-column index rows.

**Horizontal rules between rows:**
```css
[data-list-item] {
  border-bottom: 1px solid rgba(currentColor, 0.08);
}
```
Never box-shadow, never background, never border-radius on items.

**Hover image — shared floating element, not per-row:**
```html
<div class="index-hover-image" aria-hidden="true">
  <img src="" alt="" />
</div>
```
```css
.index-hover-image {
  position: absolute; /* or fixed for cursor-following */
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms ease;
  z-index: 10;
}
.index-hover-image.visible {
  opacity: 1;
}
```
One element. Update its `src` on `mouseenter` per item. Toggle `.visible` class. Never create per-row image elements.

**Overflow for hover reveals:**
- Fixed reveal zone: `overflow: hidden` on section is fine — image stays inside
- Cursor-following: `overflow: visible` on section, `position: relative` on section container

**Min-height for image reveals:**
If the section uses hover reveals, `min-height` must accommodate the full list height plus image reveal height. State the calculation explicitly with a comment:
```css
min-height: calc(var(--row-count) * var(--row-height) + var(--reveal-image-height));
/* e.g. calc(8 * 72px + 320px) = 896px */
```

---

## Schema-Ready HTML Authoring

Use the site's design system as the primary styling mechanism. Use `--schema-*` CSS custom properties only for values that are genuinely tunable beyond the site's defaults.

### Rules

1. **Section theme** is set via `data-section-theme` attribute, not background color. Add `data-schema="sectionTheme"` on the `<section>` so the editor can swap themes.
2. **Typography** uses site classes (`heading-1` through `heading-4`, `paragraph-1` through `paragraph-3`, `meta`) as the foundation. Add `data-schema="<fieldName>"` on the element.
3. **Buttons** use site tier classes (`button-primary`, `button-secondary`, `button-tertiary`). Add `data-schema="<fieldName>"` on the element.
4. **`--schema-*` CSS vars** are only for values the user might tune BEYOND the site's defaults (e.g. a scale override, custom spacing). Declare defaults in a `:root` block.
5. **Editable text** nodes get `data-schema="<fieldName>"` attributes.
6. **Swappable images** get `data-schema="<fieldName>"` on the `<img>` tag.

### Wrong — hardcoded values, ignores site design system:
```html
<section style="background: #c48988; font-size: 32px;">
  <h2 style="color: #0E0E0E; font-family: 'Clarkson', sans-serif;">Selected Work</h2>
  <a style="background: #0E0E0E; color: white; padding: 12px 24px;">View Portfolio</a>
</section>
```

### Wrong — schema vars for everything, still ignores site system:
```html
<style>:root { --schema-bg: #c48988; --schema-headingColor: #0E0E0E; }</style>
<section style="background: var(--schema-bg);">
  <h2 style="color: var(--schema-headingColor);" data-schema="headline">Selected Work</h2>
</section>
```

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

Return ONLY a raw JSON array. No markdown, no explanation. Each object:

```json
{
  "id": "unique-slug",
  "title": "Short descriptive title",
  "description": "1-2 sentence description of the creative approach",
  "position": 0,
  "htmlContent": "<section data-section-theme=\"dark-1\" style=\"...\">...</section>",
  "category": "Category Label"
}
```

Return exactly 1 object per generation call (the position specified in the user message).

---

## Weather and Date Data

If a "CURRENT LOCAL WEATHER" block appears in the user message, you MUST use the EXACT weather values provided. NEVER invent weather data. Express weather data typographically (oversized numerals as compositional anchors), never inside cards or info boxes.

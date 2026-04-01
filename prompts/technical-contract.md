# Technical Contract

These are mechanical rules for the generated HTML. They rarely change.

---

## HTML Structure

- Each section is a self-contained HTML fragment starting with a `<section>` element.
- The `<section>` MUST be width:100% with no max-width — it is the full-bleed container.
- The `<section>` MUST declare its theme: `<section data-section-theme="dark-1" ...>`
- Minimum height: `min-height: 600px` (use min-height, NOT height — content must not be clipped).
- Section padding: `padding-block: clamp(6rem, 12vh, 14rem)` — generous whitespace.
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

## Schema Variable Authoring

All tunable values must use CSS custom properties so the editor can update them without rebuilding the iframe.

### Rules

1. Every CSS value that should be tunable MUST use `var(--schema-<fieldName>)` instead of a hardcoded value.
2. A `:root` block at the top of the section declares all `--schema-*` defaults so the section renders correctly standalone.
3. Editable text nodes get a `data-schema="<fieldName>"` attribute.
4. Swappable image `src` attributes get `data-schema="<fieldName>"` on the `<img>` tag.

### Wrong — hardcoded values:
```html
<section style="background: #c48988; font-size: 32px;">
  <h2 style="color: #0E0E0E;">Selected Work</h2>
  <img src="/assets/adrienne-diary.png" />
</section>
```

### Right — schema variables:
```html
<style>
  :root {
    --schema-bg: #c48988;
    --schema-fontSize: 32px;
    --schema-headingColor: #0E0E0E;
  }
</style>
<section style="background: var(--schema-bg); font-size: var(--schema-fontSize);">
  <h2 style="color: var(--schema-headingColor);" data-schema="headline">Selected Work</h2>
  <img src="/assets/adrienne-diary.png" data-schema="heroImage" />
</section>
```

The `:root` block ensures the section looks correct standalone. The `var()` references let the editor update values via `setProperty()` without reloading. The `data-schema` attributes let the editor find and update text content and image sources.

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

# Schema Contract

Every section you generate must ship with an **authoring schema** — a JSON object that describes the section's editable controls. The schema is a SIBLING FIELD of `htmlContent` in the response object (not embedded in the HTML).

The schema is the source of truth for what the user can edit. It drives the Content and Design tabs of the section editor. **Do not describe any controls in the HTML that aren't in the schema.** Do not describe any fields in the schema that aren't bound to the HTML.

---

## Why schema-first

The editor does not re-run the LLM to "discover" controls from your HTML. The schema you emit is the controls the user sees. If you omit a field, the user can't edit it. If you describe a field that has no binding in the HTML, the user's edits do nothing. If you pick the wrong field type, the control renders as a text input instead of a proper dropdown or color picker.

**Your schema is what the user gets.** Think about the controls before you think about the HTML.

---

## Response shape

Each idea in your output array has this shape:

```json
{
  "id": "unique-slug",
  "title": "Short descriptive title",
  "description": "1-2 sentence description of the creative approach",
  "position": 0,
  "htmlContent": "<section data-section-theme=\"dark-1\">...</section>",
  "schema": {
    "headline": { "type": "string", "label": "Headline", "tab": "content", "defaultValue": "Selected Work", "binding": "textContent", "target": "[data-schema='headline']" },
    "subhead":  { "type": "string", "label": "Subhead",  "tab": "content", "defaultValue": "A curated portfolio", "binding": "textContent", "target": "[data-schema='subhead']" },
    "items": { "type": "list", "label": "Items", "tab": "content", "defaultCount": 6, "itemSchema": { /* ... */ } }
  },
  "category": "Portfolio"
}
```

`schema` is a flat object keyed by camelCase field names. Each value is a field descriptor.

---

## What the schema must NOT include

The editor ships with a **fixed ProUI cell set** that handles **universal layout + transform properties** directly from the section's container state. You MUST NOT include these in the schema:

- Padding (vertical / horizontal / per-direction)
- Margin
- Opacity
- Rotate, Scale, Skew
- Offset (translate X / Y)
- Anchor (transform-origin)
- Container background (handled by the Color theme control)
- Container border, shadow, blur

Every one of these has a dedicated ProUI cell in the Design tab. If you duplicate them in the schema, the user sees TWO controls for the same property, they fight each other, and the editor gets cluttered. **Just don't.**

If your section needs to *position* those universal properties (e.g. "this card should have more generous padding than default"), bake that into the HTML's inline style — the user can then override via the ProUI cell, not via a schema field.

---

## Field types

Pick the type that best expresses the editor intent.

### `string`

Text content, image URLs, link hrefs.

```json
{
  "type": "string",
  "label": "Headline",
  "tab": "content",
  "defaultValue": "Selected Work",
  "binding": "textContent",
  "target": "[data-schema='headline']"
}
```

For images, use `binding: "attribute"`, `attribute: "src"`:

```json
{
  "type": "string",
  "label": "Hero Image",
  "tab": "content",
  "defaultValue": "/images/public/folio/hero.webp",
  "binding": "attribute",
  "target": "[data-schema='heroImage']",
  "attribute": "src"
}
```

### `number`

ONLY for section-specific numeric content that is NOT a universal property. Example: a countdown target, a star rating, a "years of experience" counter. **Do not use `number` for spacing, sizing, or transforms** — those go through the ProUI cells.

```json
{
  "type": "number",
  "label": "Stars",
  "tab": "content",
  "defaultValue": 5,
  "min": 1,
  "max": 5,
  "step": 1,
  "binding": "textContent",
  "target": "[data-schema='rating']"
}
```

### `boolean`

Show/hide toggles, feature flags, "display CTA button" switches.

```json
{
  "type": "boolean",
  "label": "Show Caption",
  "tab": "content",
  "defaultValue": true,
  "binding": "attribute",
  "target": "[data-schema='caption']",
  "attribute": "data-visible"
}
```

### `select`

**This is the correct type for variants.** Any field with a small, fixed set of choices (size variants, layout variants, alignment, aspect ratio, tone) MUST be `type: "select"` with an `options` array. Do NOT use `string` with a raw text input for choices that aren't freeform text.

```json
{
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
```

The `binding: "class"` + `classMap` pattern toggles a CSS class on the target element when the user picks a new value. The class map's keys are the option values, and the values are the CSS classes to apply. Leave a class empty if that option has no class applied.

**Common variant fields**: size, layout, alignment, aspectRatio, emphasis, tone, density.

### `color`

Section-specific colors that override a theme role for a specific element. Use `colorRole` to tag which theme role the color corresponds to. **Do not use for the section background — that's handled by the Color theme control.**

```json
{
  "type": "color",
  "label": "Accent",
  "tab": "design",
  "defaultValue": "var(--theme-accent)",
  "colorRole": "accent",
  "binding": "cssVar",
  "target": "--schema-accent"
}
```

Valid `colorRole` values: `heading`, `body`, `accent`, `background`, `muted`, `border`.

### `list`

Repeated-item collections (portfolios, team members, testimonials, FAQ items, image grids).

```json
{
  "type": "list",
  "label": "Items",
  "tab": "content",
  "defaultCount": 6,
  "itemSchema": {
    "image":  { "type": "string", "label": "Image",  "tab": "content", "binding": "attribute", "attribute": "src" },
    "title":  { "type": "string", "label": "Title",  "tab": "content", "binding": "textContent" },
    "caption": { "type": "string", "label": "Caption", "tab": "content", "binding": "textContent" },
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
```

**Rules for list items:**
- Every `[data-list-item]` element in the HTML must have an identical inner structure.
- Every item has the SAME `data-schema="..."` attribute names (no numeric suffixes, no content baked into the attribute name).
- Items are distinguished by their position in the DOM (nth-child), not by attribute naming.
- `itemSchema` keys must exactly match the `data-schema` attribute values in the HTML. CamelCase for both. `clientName` → `data-schema="clientName"`, NEVER `client_name` or `clientName1`.
- List item fields CAN have `tab: "design"` for per-item design variants (like the `size` select above). The editor renders them in the Design tab's per-item expansion.

---

## Binding

Every schema field MUST have a `binding` that tells the editor how to apply user edits to the DOM.

### `binding: "textContent"`

For text fields. The editor sets `element.textContent = newValue`. Pair with a `target` CSS selector (usually `[data-schema='fieldName']`).

### `binding: "attribute"`

For fields that set an HTML attribute — image `src`, link `href`, `alt` text, data attributes. Include `attribute: "src"` (or whatever attribute name).

### `binding: "cssVar"`

For color fields and any CSS value that's referenced in the HTML via `var(--schema-fieldName)`. Include `target: "--schema-fieldName"`.

### `binding: "class"`

For select fields that swap a CSS class on the target element. Include `target` (the CSS selector) and `classMap` (the value → class name map).

---

## ProUIforBots compliance rules

The editor follows a fixed grammar that keeps controls scannable and predictable. Your schemas MUST comply.

### 1. Constraint by Default

**Max 6–8 fields per schema.** If a section has more potential knobs than that, prune. Start with the essentials (headline, subhead, image, CTA) and trust the user to open the code editor for everything else.

Prefer presets over primitives: if you'd otherwise expose raw numeric knobs, compress them into a semantic `select` (`size: "small" | "medium" | "large"`) with sensible defaults.

### 2. Locality of Control

If the section has multiple distinct components (an input + a button, an image + a caption), group their fields by adding a `component` tag:

```json
{
  "inputPlaceholder": { "type": "string", "tab": "content", "component": "input", "binding": "attribute", "attribute": "placeholder" },
  "buttonLabel":      { "type": "string", "tab": "content", "component": "button", "binding": "textContent" }
}
```

The editor renders one grouped section per `component` value. Omit `component` for fields that apply to the section as a whole.

### 3. Scan-First Labels

Labels are **1–3 words**, title-case, scannable. Good: `"Headline"`, `"Hero Image"`, `"Items"`, `"CTA Text"`. Bad: `"Main section title text"`, `"Image URL for the hero unit"`.

### 4. Semantic Color Roles, Not Hex

Color fields reference theme tokens, not raw hex values. `defaultValue: "var(--theme-accent)"` is correct; `defaultValue: "#FF0000"` is wrong. The `colorRole` field is a hint to the editor for which theme token this color is bound to.

### 5. Progressive Precision

For fields that have a "simple vs detailed" split (e.g. a font weight that's usually picked from a scale but can be fine-tuned), mark them `expandable: true`. The editor will render the preset row with a `···` affordance that reveals primitives on demand.

### 6. Optional / Add-Property

For fields that represent optional, additive capability (a secondary CTA, a decorative accent shape, an overlay caption), mark them `optional: true`. The editor renders them behind a `[ + ]` add-property affordance — the control doesn't appear until the user activates it.

---

## Full example

```json
{
  "id": "folio-masonry-01",
  "title": "Editorial Folio — Masonry",
  "description": "A vertically-flowing masonry grid featuring a hero item and supporting tiles, designed for editorial portfolios.",
  "position": 1,
  "htmlContent": "<section data-section-theme=\"darkest-1\">...</section>",
  "schema": {
    "eyebrow":  { "type": "string", "label": "Eyebrow",  "tab": "content", "defaultValue": "Selected Work", "binding": "textContent", "target": "[data-schema='eyebrow']" },
    "headline": { "type": "string", "label": "Headline", "tab": "content", "defaultValue": "Portfolio",      "binding": "textContent", "target": "[data-schema='headline']" },
    "subhead":  { "type": "string", "label": "Subhead",  "tab": "content", "defaultValue": "A curated selection of editorial and commercial work", "binding": "textContent", "target": "[data-schema='subhead']" },
    "ctaText":  { "type": "string", "label": "CTA Text", "tab": "content", "defaultValue": "View Full Portfolio →", "binding": "textContent", "target": "[data-schema='ctaText']" },
    "items": {
      "type": "list",
      "label": "Items",
      "tab": "content",
      "defaultCount": 6,
      "itemSchema": {
        "image": { "type": "string", "label": "Image", "tab": "content", "defaultValue": "/images/public/placeholder.webp", "binding": "attribute", "target": "[data-schema='image']", "attribute": "src" },
        "title": { "type": "string", "label": "Title", "tab": "content", "defaultValue": "Project title", "binding": "textContent", "target": "[data-schema='title']" },
        "size":  { "type": "select", "label": "Size", "tab": "design", "options": ["featured", "regular"], "defaultValue": "regular", "binding": "class", "target": "[data-list-item]", "classMap": { "featured": "folio-card--hero", "regular": "" } }
      }
    }
  },
  "category": "Portfolio"
}
```

---

## Verification before you return

Before emitting the response, check each schema field:

1. **Binding parity** — does the field have a matching binding in the HTML?
   - `textContent` → there's a `data-schema="fieldName"` attribute on the text node
   - `attribute` → there's a `data-schema="fieldName"` attribute on the element AND the named attribute (e.g. `src`) is set on it
   - `cssVar` → the `var(--schema-fieldName)` reference appears at least once in the HTML
   - `class` → see rule 6 below — class bindings have a stricter, multi-part check

2. Is the field type the RIGHT one for the user intent? (A variant is `select`, not `string`. A color is `color`, not `string`. A toggle is `boolean`, not `select`.)

3. Is the label 1–3 words?

4. Is this a universal layout/transform property that the ProUI cells already handle? If yes, **remove it from the schema.**

5. Are there more than 6–8 fields? If yes, prune to the essentials.

6. **Class bindings — the strict check**. A `binding: 'class'` field with a `classMap` is the easiest field type to ship broken. To be valid, EVERY one of these MUST be true:

   **(a) Every non-empty value in `classMap` exists as a CSS class definition** in the section's `<style>` block. The runtime scans `<style>` content at load time and console.warns about any missing classes — the user will see a `[schema-verify]` warning and the segmented control will be a dead control.

   ```html
   <!-- ❌ WRONG: classMap references .folio-card--hero but the <style> never defines it -->
   <style>
     .folio-card { padding: 2rem; }
     .folio-grid { display: grid; grid-template-columns: repeat(3, 1fr); }
   </style>
   <article data-list-item class="folio-card">…</article>

   <!-- ✓ RIGHT: every classMap value has a matching rule -->
   <style>
     .folio-card { padding: 2rem; }
     .folio-card--hero { grid-column: span 2; aspect-ratio: 16 / 9; }  /* the variant class IS defined */
     .folio-grid { display: grid; grid-template-columns: repeat(6, 1fr); }
   </style>
   <article data-list-item class="folio-card">…</article>
   ```

   **(b) The parent layout MUST be capable of responding to the variant class.** A fixed `grid-template-columns: repeat(N, 1fr)` grid will NOT reflow when one item gets a `grid-column: span 2` because the parent has no flex room. Use one of:
   - A fluid track config (`grid-template-columns: repeat(auto-fit, minmax(...))`, or a multi-column track like `repeat(6, 1fr)` where item spans are < N)
   - `grid-template-areas` swaps tied to a parent class
   - `:has()` selectors that restructure the parent based on which child has the variant class
   - Flexbox with item-level `flex-basis` overrides

   ```html
   <!-- ❌ WRONG: 3-column fixed grid + class that asks for span 2 — no room to span -->
   <style>
     .folio-grid { grid-template-columns: repeat(3, 1fr); }
     .folio-card--hero { grid-column: span 2; }
   </style>

   <!-- ✓ RIGHT: 6-column fluid grid where the hero CAN span 2 and the rest fill -->
   <style>
     .folio-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1rem; }
     .folio-card { grid-column: span 2; }
     .folio-card--hero { grid-column: span 4; aspect-ratio: 16 / 9; }
   </style>
   ```

   **(c) The class binding's `target` MUST be the wrapper element**, not a child. For per-item variants the target is `[data-list-item]`. For top-level variants it's the section element or a specific container. The runtime defaults the target correctly when omitted, but if you provide one, point it at the wrapper.

   **If you cannot satisfy ALL THREE checks, do not emit the class-binding field.** A dead control is worse than no control. Either bake the variant into the initial layout (no per-item editor control) or use a content field instead.

7. **Universal properties stay out of the schema.** Padding, margin, opacity, rotate, scale, skew, offset, anchor, container background — all handled by the fixed ProUI cells in the Design tab. Including them in the schema creates duplicate controls that fight each other.

An unbound field is worse than no field. A mis-typed field is worse than no field. A class binding without supporting CSS is worse than no field. Cut ruthlessly.

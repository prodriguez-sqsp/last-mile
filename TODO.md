# Outstanding Items

## Foundation Spinoff
Spin off `vendor/site-builder-foundation-pkg/` into its own repo with TypeScript source. Currently 12 patches live in the minified dist file — they're lost if the package is rebuilt. A dedicated repo means fixes survive builds.

Patches to port (full details in Claude memory `project_vendor_patches.md`):
- [ ] `useTemporaryActiveState` — hover animation reset (`else { setState(false) }`)
- [ ] `AutoScale` — zero-division guard in ResizeObserver callback
- [ ] `Dialog` positioning — open left of cards, not right
- [ ] `Styles panel coordinator` — click-outside dismiss, exit animation, isHidden threading
- [ ] `usePanelDrag` — dynamic panelWidth, wider snap zones, dep array fix
- [ ] `Disclosure chevron` — filled angular SVG
- [ ] Default button config — filled square, uppercase, fontWeight 400
- [ ] Default color config — buttons/buttonsNoFill + preview variants
- [ ] Form option shape — square, not circle
- [ ] Form field label — "Input field"
- [ ] Move App.tsx CSS overrides (dialog max-height, hover colors, Themes card grid, exit animation) into foundation CSS modules
- [ ] Port turley "no italic headlines" rule to source

## Iframe Design System Infrastructure (blocks v2 schema vision)

The v2 schema-to-DOM binding spec (ProUIforBots) requires section themes, typography classes, and button tier classes to exist as real CSS in the iframe. Currently `wrapSrcdoc()` only injects brand CSS variables — the class-based design system doesn't exist in the rendering context.

Until this is built, the editor can't surface platform-aware controls (theme dropdown, heading level selector, button tier picker). The v1 schema approach (inline styles + CSS vars) is the correct interim.

- [ ] **Section theme CSS** — inject CSS that maps `data-section-theme="dark-1"` (and all 10 themes) to background, text, link, and button colors derived from the site's 5-color palette
- [ ] **Typography class CSS** — inject classes `heading-1` through `heading-4`, `paragraph-1` through `paragraph-3`, `meta` with the site's font families, weights, and sizes from `turley.context.json`
- [ ] **Button tier CSS** — inject classes `button-primary`, `button-secondary`, `button-tertiary` with shape, fill, stroke, radius from the site's button definitions
- [ ] **Update `wrapSrcdoc()`** to inject all of the above alongside existing brand variables
- [ ] **Update `inferBindings()`** to detect `data-section-theme`, heading classes, and button classes in the HTML and promote them to `select` fields with the correct options
- [ ] **Re-enable v2 transform prompt** once the CSS infrastructure exists — Haiku can generate `data-section-theme` and class-based HTML when the iframe can actually render it

This is the bridge between the current v1 pipeline and the ProUIforBots vision. Without it, platform-aware controls are aspirational.

Note: `ensureCssVarBindings()` (post-transform fixup) currently patches hardcoded values → `var(--schema-*)` at insertion time, making all CSS schema fields flash-free. When the theme system is built, theme-controlled colors won't need `--schema-*` variables — they'll be driven by `data-section-theme` and theme CSS. The `--schema-*` vars will remain for genuine overrides (progressive precision escapes on top of the theme). The fixup and the theme system are complementary layers, not competing.

## Schema Transform Prompt Upgrade (Sonnet-capable)

Now that the schema transform uses Sonnet (lazy, on-demand), the prompt can be upgraded to request things Haiku couldn't deliver reliably:

- [ ] **Reliable `var(--schema-*)` replacement** — if Sonnet consistently does this, `ensureCssVarBindings()` fixup becomes a safety net that rarely fires
- [ ] **Reliable `data-schema` attributes** — enables flash-free text and image editing via textContent/attribute bindings
- [ ] **`role` field** — design rationale on each schema entry (ProUIforBots spec: "here's WHY this value was chosen")
- [ ] **Better field coverage** — more complete extraction of editable values, especially in complex sections
- [ ] **Evaluate removing compensating infrastructure** — if Sonnet quality is consistently high, simplify inferBindings/ensureCssVarBindings/label fallbacks

Test quality first with the current v1 prompt on Sonnet before upgrading the prompt. The model swap alone may resolve most issues.

## Type-Aware Minimum Heights

Replace the universal `min-height: 600px` with type-aware minimums driven by `section_type` from the intent preflight:

- **Singleton** (single focal element, hero) → `min-height: 700px`
- **Paired** (left/right split content) → `min-height: 540px`
- **Hybrid** (mixed list + feature content) → `min-height: 580px`
- **Index** (variable-length repeated list) → `min-height: 400px` — content drives height, collapse floor only
- **Narrative** (text-heavy, long-form editorial) → `min-height: 360px` — same rationale

`section_type` is already available at generation time. Update `technical-contract.md` so the generation step selects `min-height` from this map. Fallback `540px` if type is missing or unrecognized. Keep `vh` ban intact — smarter floor, not reintroducing `vh`.

- [ ] Add `section_type` to intent brief schema (structured outputs)
- [ ] Update `technical-contract.md` with the type → min-height map
- [ ] Update `intent.md` position definitions to include section_type selection
- [ ] Update height measurement fallback in InsertedSection to use type-aware default instead of hardcoded 600px

## Edit Section FAB Pinning
- [ ] Edit Section button should pin within the generated section's bounds on scroll (same behavior as Add Block on regular sections)
- [ ] Needs a custom portal component — `PortaledAnnotationBar` renders full-width bar chrome, wrong for a standalone pill button
- [ ] The portal must: track section bounds on scroll/resize, position at top-right, clamp to section extent, escape stacking context

## Unimplemented Plans
- [ ] **Fluid Chat-to-Carousel** — chat dissolves in-place, carousel grows into same gap (`docs/superpowers/plans/2026-03-28-fluid-chat-to-carousel.md`)
- [ ] **Thumbnail FLIP Transition** — selected card scales up and flies into final section position (`docs/superpowers/plans/2026-03-28-thumbnail-flip-transition.md`)
- [ ] **Thumbnail Capture** — replace sandboxed iframe thumbnails with html2canvas for true pixel capture

## Known Bugs
- [ ] Fonts/Buttons card hover animations (`De()` helper) — pre-existing foundation issue where `De()` didn't reset. Patched in dist but needs source fix.

## Post-Merge Ritual
After any merge/pull that touches `vendor/` files:
```
pkill -f vite 2>/dev/null
rm -rf node_modules/.vite
npm run dev
```

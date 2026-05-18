# Outstanding Items

## River Template — Phase 2 Dividers

The N-divider refactor shipped phase 1 (3 seams: header/hero, hero/value-props, testimonial/programs). Adding the remaining 5 seams is mechanical now that `renderDividerSeam(idx, anchor, chatOpen, setChatOpen)` exists in `SiteCanvas`. See `RIVER_TEMPLATE.md` for the architectural map.

For each new seam: add per-divider `divider{N}Anchor` + `divider{N}ChatOpen` state, register a `useDividerAnchor(N, selector, isRiverActive, setter)` call, drop `{renderDividerSeam(N, ...)}` between the right sections in the River branch, grow `dividerWrapperRefs` from 3-slot to 8-slot.

- [ ] **div 3** — value-props ↔ testimonial
- [ ] **div 4** — programs ↔ instructor
- [ ] **div 5** — instructor ↔ stories
- [ ] **div 6** — stories ↔ offer
- [ ] **div 7** — offer ↔ footer

Optional cleanup once phase 2 lands:
- [ ] Migrate Raquel's inert divider 0 (header/hero) to `renderDividerSeam(0, ...)` for full chat parity with River
- [ ] Testimonial section grid spacing — another pass against the source screenshot to tighten pull-quote letter-spacing + stat row alignment
- [ ] Replace the Adrienne-specific brand-frame example in `prompts/intent.md` with a neutral generic so all shared system prompts stay site-agnostic

## Foundation Spinoff
Spin off `vendor/site-builder-foundation-pkg/` into its own repo with TypeScript source. All 12 historical dist patches have been resolved as of 2026-04-08 — full per-patch resolution in Claude memory `project_vendor_patches.md` (ports 1-3, 5, 7-8, 12 landed in foundation source; 4, 6 obsoleted by better architecture; 9, 10, 11 were already in source; turley patch obsoleted — turley is no longer a separate vendor package, the pipeline lives in `src/pipeline/`). The remaining work is the spinoff itself:

- [x] All 12 historical dist patches resolved — no manual dist surgery remains. Foundation now has a clean source → build → vendor pipeline.
- [ ] Extract `vendor/site-builder-foundation-pkg/` into its own repository with TypeScript source exposed
- [ ] Switch to direct source edits as the primary workflow, deprecating the nuclear-rebuild-and-re-vendor loop

## Iframe Design System Infrastructure

Substantially shipped as of 2026-04-08. The v2 schema-to-DOM binding spec (ProUIforBots) required section themes, typography classes, and button tier classes to exist as real CSS in the iframe. Most of the bridge is now in place — platform-aware controls (theme dropdown, button tier variants) are live.

- [x] **Section theme CSS** — shipped via `emitSectionThemeCSS` in foundation, injected into iframes by `wrapSrcdoc()` alongside brand variables
- [x] **Button tier CSS** — shipped via `emitButtonPackCSS` in foundation. Doubled-class specificity trick (`.button-primary.button-primary`) beats the `[data-section-theme] a` base rule. Colors pull from `--theme-button-bg` / `--theme-button-text` (the only role pair guaranteed to contrast in every theme), injected via `wrapSrcdoc()`. Hot-swap supported via live broadcast effect mirroring the theme broadcast.
- [x] **Update `wrapSrcdoc()`** — now takes a `buttonPack` parameter and injects section theme CSS + button pack CSS alongside brand variables
- [x] **Update `inferBindings()`** — class-bound itemSchema runtime is in place (`App.tsx` list-item handler routes class bindings through `applyBinding` with the item element as scope; `[data-list-item]` wrapper-sentinel targets land on the wrapper, not a child)
- [x] **v2 transform prompt** — obsoleted. Schema-first generation eliminated the two-step transform pipeline entirely: sections emit HTML + schema together in one LLM call. See `prompts/schema-contract.md`.
- [ ] **Typography class CSS inside iframes** — still open. Editor chrome consumes Rosetta typography tokens (`--text-body-font-size` etc.) but `IFRAME_BRAND_CSS` deliberately does NOT forward `--text-*` tokens to section iframes. If the prompts evolve to instruct the LLM to emit `class="heading-1"` style markup, a matching typography class injection in `wrapSrcdoc()` will be needed.

Note: `ensureCssVarBindings()` (post-transform fixup) remains as a safety net for malformed LLM output that misses `var(--schema-*)` references. With schema-first generation, most sections no longer need the fixup — it's a fallback, not the primary path.

## Schema Transform Prompt Upgrade — SUPERSEDED 2026-04-08

This section described upgrading the two-step schema transform (HTML generation → schema reverse-engineering by a second model pass). That entire pipeline has been replaced by schema-first generation: sections now emit HTML and schema together in one LLM call, with the canonical grammar in `prompts/schema-contract.md`. The "compensating infrastructure" bullet is partially resolved — `inferBindings`, `ensureCssVarBindings`, and label fallbacks are now legacy fallback paths for malformed output, not the primary path. No further action required on this section.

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
- [x] Edit Section button pins within section bounds on scroll via `position: sticky` in a zero-height wrapper — same pattern as Add Block
- [x] No custom portal needed — sticky + flex-end keeps it right-aligned within the section-hover-zone

## Unimplemented Plans
- [ ] **Fluid Chat-to-Carousel** — chat dissolves in-place, carousel grows into same gap (`docs/superpowers/plans/2026-03-28-fluid-chat-to-carousel.md`)
- [ ] **Thumbnail FLIP Transition** — selected card scales up and flies into final section position (`docs/superpowers/plans/2026-03-28-thumbnail-flip-transition.md`)
- [ ] **Thumbnail Capture** — replace sandboxed iframe thumbnails with html2canvas for true pixel capture

## Known Bugs
- [ ] Fonts/Buttons card hover animations (`De()` helper) — pre-existing foundation issue where `De()` didn't reset. Patched in dist but needs source fix.
- [ ] **Variant occasionally fails to generate** — empty gray slot among the otherwise-successful variants. Root cause: `useIdeaGeneration.ts` runs N parallel `executeRequest` calls inside `Promise.allSettled`. A single failing request (Anthropic `overloaded_error`, stream truncation mid-JSON, or malformed delta) silently leaves that position empty; the pipeline only flips to `error` phase when *all* ideas fail. Diagnostic: `[pipeline] Position N done. Content length: <low>` with no following `Idea emitted` line. Possible fixes: per-position retry with backoff, surface "1 of N failed" inline, add a "regenerate this slot" affordance, or bump `max_tokens`. Architecture context in `GENERATE_SECTION_DIVIDER.md` (this bug is in the pipeline, not the divider, but the divider doc lists current backlog).

## Post-Merge Ritual
After any merge/pull that touches `vendor/` files:
```
pkill -f vite 2>/dev/null
rm -rf node_modules/.vite
npm run dev
```

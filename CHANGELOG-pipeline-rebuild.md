# Pipeline Rebuild Changelog — 2026-04-01 to 2026-04-02

37 commits. Full migration from Turley vendor repo to independent pipeline with intent-driven generation, flash-free schema editing, and CSS-context-aware DOM binding.

---

## Architecture Changes

### Turley Vendor Migration
- All pipeline code moved from `vendor/turley-pkg/` to `src/pipeline/` (buildSystemPrompt, buildImageCatalog, generateIdeas, extractAndEmitIdeas, streamIdeas, weatherContext, types)
- Scanner code moved to `src/scanner/` (scan, generate)
- Turley removed from package.json, vercel.json, package-lock.json
- `vendor/turley-pkg/` deleted entirely. `vendor/site-builder-foundation-pkg/` untouched.
- Node stubs (`node:fs`, `node:path`) removed from vite.config.ts

### Prompt Skill Files
- `/prompts/intent.md` — preflight prompt producing 3 position-specific compositional briefs
- `/prompts/design.md` — 4-layer design skill: Compositional Principles, Platform Materials, Craft Guardrails, Technology & Animation Posture
- `/prompts/technical-contract.md` — mechanical rules: HTML structure, schema authoring, Three.js conventions, JSON output format
- Loaded via Vite `?raw` imports at build time. `*.md?raw` type declaration in `vite-env.d.ts`.

### Intent Preflight
- 3 parallel isolated Haiku calls, one per position (Quiet, Confident, Ambitious)
- Diversity through isolation — each call can't see what the others produce
- Structured outputs (`output_config.format` with JSON schema) guarantees valid JSON
- Intent briefs go in user message (not system prompt) to preserve prompt caching

### System Prompt Assembly
- `buildSystemPrompt.ts` is a lightweight assembler: reads `design.md` + `technical-contract.md` via `?raw`, appends site context + CSS vars + image catalog
- System prompt identical across all 3 Sonnet generation calls — position 0 warms cache, positions 1-2 read at 0.1x cost

### 3-Position Spectrum
- Reduced from 6 positions to 3: Quiet (0), Confident (1), Ambitious (2)
- Carousel updated from `[0, 2, 4]` to `[0, 1, 2]` mapping

---

## Schema-to-DOM Live Binding

### Type System
- `TabbedSchemaField` extended with `binding`, `target`, `attribute`, `unit`, `role`, `options`
- Binding types: `cssVar` (setProperty), `textContent` (querySelector), `attribute` (setAttribute)

### Per-Field Update Strategy
- Each field independently tries v2 targeted DOM update first
- Falls back to legacy string replacement only if v2 selector doesn't match
- CSS var bindings: `setProperty` when HTML has `var()` reference (flash-free), legacy when it doesn't
- Text/image bindings: querySelector on `[data-schema='fieldName']` (flash-free when present)

### CSS-Context-Aware Fixup (`ensureCssVarBindings`)
- Segment parser splits HTML into CSS-safe and CSS-unsafe zones
- CSS-safe: `<style>` blocks, `style=""` attribute values → replacements happen here
- CSS-unsafe: `<script>` blocks, text content, other attributes → never touched
- Replaces hardcoded CSS values with `var(--schema-*)`, adds `:root` defaults
- Deterministic, no model dependency — guarantees flash-free CSS editing
- Three iterations to get right: blind split/join (broke scripts) → disabled → CSS-context-aware parser (proper solve)

### `inferBindings()`
- Enriches parsed schemas with v2 binding metadata in code (deterministic)
- Image fields → attribute binding (src)
- Text fields → textContent binding (querySelector)
- CSS fields → cssVar binding (setProperty)
- Unit inference from field name/value patterns

### Section Background Resolution
- `sectionBg` extraction resolves `var()` refs back to `:root` default values
- Prevents wrapper div from inheriting brand color when fixup patches the background

---

## Schema Extraction

### Lazy Loading
- Schema extraction only fires when user switches to Content/Design view (taps toggle icon)
- Zero API calls for users who never open the editor or only use code view
- Editor opens in code view by default for generated sections, showing raw HTML
- `onRequestSchema` callback wired from IDEPanel to App

### Model Upgrade: Haiku → Sonnet
- Transform call upgraded from Haiku to Sonnet for reliability
- Cost justified by lazy loading (only runs on deliberate user intent)
- Sonnet prompt requires mandatory `data-schema` attributes on all text/image elements and `var(--schema-*)` on all CSS values
- Verification step: every schema field must have a corresponding binding in HTML

### Schema Parser
- Rewritten with brace-counting (handles nested v2 objects)
- Also matches `const schema =` without `export` keyword
- Silently returns null for empty code (no console noise)

### Panel Renderers
- `select` type renders as dropdown with options
- `image` type renders as text input (same as string)
- `field.label` guarded with fallback to fieldKey
- Number inputs show unit suffix (px, rem, vw) — shifts on hover for scrubber

---

## Pipeline Resilience

### Retry Logic (`fetchWithRetry`)
- Exponential backoff for 429 (rate limit), 529 (overloaded), 500 (server error)
- Respects `retry-after` header
- Abortable (honors AbortSignal during wait)
- Wired into all 3 API call sites: intent, generation, transform

### Structured Outputs for Intent
- JSON schema enforced at API level — no fence stripping, no control char sanitizing, no truncation
- Single brief schema per call (not array of 3)

### Error Handling
- SSE overloaded errors now surface (fixed inverted catch condition)
- Transform: 90s timeout (was unbounded)
- Partial idea position tagging prevents carousel slot collisions
- `documentElement` null guard during iframe reload

---

## Generation Quality

### Cardinal Rule
- "Positions modulate HOW something is built, not WHETHER the core request is fulfilled"
- If user asks for a game, all 3 slots are a game
- Content must fill the section at 1200px wide, never miniaturized

### Three.js Production Checklist
- Full recipe in design.md Layer 4: renderer defaults (ACESFilmicToneMapping), 3-point lighting, camera (FOV 35-50, lerped mouse), image planes, scene atmosphere, post-processing, HTML overlay requirement, animation patterns
- All with inline code examples

### Blend Modes
- Added to design.md Layer 3: `multiply`/`screen` for hover overlaps, `luminosity`/`color` for photo unification, `difference` for text legibility
- Restraint: one per section max, never on readable body text

### Asymmetric Padding
- `padding-top: clamp(4rem, 8vh, 8rem); padding-bottom: clamp(2rem, 4vh, 4rem)`
- Top breathes, bottom hugs content

### vh Ban
- `vh` banned for section `height`/`min-height` (srcdoc iframes resolve to 0)
- `vh` in padding `clamp()` is fine (degrades to rem bounds)

---

## UI Fixes

### Carousel
- IdeaCard click: `stopPropagation` prevents canvas onDeselectBlock from swallowing events
- Position mapping updated for 3-position spectrum

### Section Visibility
- 600px fallback height at 2s for sections that fail to measure
- Height capped at 5000px to prevent runaway growth
- Measurement starts at 100ms with retries at 100, 300, 600, 1000, 2000ms

### Editor Panel Positioning
- Generated sections: panel opens below Edit Section FAB (top + 62px), right-aligned
- Hero/code blocks: panel centers on block (original behavior preserved)
- `isGeneratedSection` flag passed to `getFloatingPosition`

### Code Toggle Icon
- Replaced static image with inline SVG from Figma design (Global Code component — code brackets + diamond glyph)

---

## Known Limitations / TODO

### Iframe Design System Infrastructure (blocks v2 vision)
- Section theme CSS (`data-section-theme` → colors)
- Typography class CSS (`heading-1` through `heading-4`)
- Button tier CSS (`button-primary`/`secondary`/`tertiary`)
- Until built, v1 schema approach (inline styles + CSS vars) is the interim
- `ensureCssVarBindings` and theme system are complementary layers

### Schema Transform Prompt Upgrade (Sonnet-capable)
- Reliable `var()` and `data-schema` generation (may reduce need for fixup)
- `role` field (design rationale) on schema entries
- Evaluate simplifying compensating infrastructure if Sonnet quality is consistently high

### Type-Aware Minimum Heights
- Replace universal `min-height: 600px` with `section_type`-driven minimums
- Singleton 700px, Paired 540px, Hybrid 580px, Index 400px, Narrative 360px

### Edit Section FAB Pinning
- Custom portal component needed (PortaledAnnotationBar is wrong for standalone pill)

### Other
- "tabs" ghost text in editor panel (cosmetic, unidentified)
- Transform errors not surfaced in UI (console only)

---

## Cost Profile

- Intent preflight: ~$0.03 per generation (3 Haiku calls with structured outputs)
- Generation: prompt caching restored — system prompt shared across 3 Sonnet calls
- Schema transform: ~$0.08 per extraction (Sonnet, lazy — only on user demand)
- Net: roughly equivalent to old Turley pipeline + $0.03 intent + $0.08 per schema request

---

## Commits (37 total, oldest → newest)

1. `3221a31` feat: migrate turley vendor into src/pipeline, add intent preflight + prompt skill files
2. `588e7b6` fix: carousel card clicks, position mapping, error handling
3. `c931c21` fix: section visibility fallback + Three.js production checklist
4. `c1d6f39` fix: positions modulate aesthetic, never override core prompt functionality
5. `33547de` fix: robust markdown fence stripping in intent preflight parser
6. `ee41689` feat: schema-to-DOM live binding v2 — platform-aware editing without flash
7. `05d0534` feat: retry logic, guarded JSON parse, transform timeout
8. `b33d8b4` fix: replace intent JSON parsing with structured outputs
9. `3a2aaf4` fix: restore prompt caching, split intent into parallel calls, UI guards
10. `7fc11be` fix: schema parser brace-counting + blend modes in design skill
11. `58fdaa9` fix: schema parser finds more patterns, panels render select/image types
12. `c38b5a4` fix: revert transform prompt to v1 (reliable), infer bindings in code
13. `4f8a6d3` docs: add iframe design system infrastructure to TODO
14. `906ca71` fix: per-field v2/legacy fallback instead of binary path switch
15. `6ff8bcb` fix: color schema updates + quiet empty schema warnings
16. `309e7a5` docs: add comprehensive pipeline rebuild changelog
17. `85c8093` fix: flash-free cssVar when HTML uses var(), legacy fallback when it doesn't
18. `6070e2c` revert: restore EditSectionFab to original position:absolute
19. `bb95f3f` revert: restore EditSectionFab to original position:absolute
20. `a5ed1c2` docs: add Edit Section FAB pinning to TODO
21. `b9f9d8a` fix: editor panel opens below Edit Section FAB, not centered on section
22. `e52cabb` fix: editor panel right-aligned for full-width generated sections
23. `7f5f077` fix: ban vh units for section height/min-height in technical contract
24. `6e97620` feat: post-transform fixup ensures all CSS fields use var() — zero rebuilds
25. `39d84d4` fix: post-transform fixup skips text/image fields — var() only works in CSS
26. `7b73bf7` feat: lazy schema extraction + new code toggle icon from Figma
27. `1770e71` feat: swap schema transform from Haiku to Sonnet
28. `5db8b8f` fix: show raw HTML in code editor before transform runs
29. `1ab3959` fix: handleRequestSchema stale closure — add missing dependencies
30. `60f0ef8` fix: section background extraction resolves var() refs from :root
31. `9cc45a7` feat: upgrade transform prompt for Sonnet — mandatory DOM bindings
32. `1cc538e` fix: cap section height measurement at 5000px to prevent runaway growth
33. `4b317ed` docs: add type-aware minimum heights to TODO
34. `fe0703f` fix: unit labels on number fields + restore hero editor positioning
35. `546f6a0` fix: guard documentElement null during iframe reload
36. `b2b375a` fix: disable ensureCssVarBindings — breaks script blocks
37. `fe6c4c8` feat: CSS-context-aware ensureCssVarBindings — proper implementation

# Pipeline Rebuild Changelog — 2026-04-01

Full migration from Turley vendor repo to independent pipeline architecture with intent-driven generation, prompt skill files, and flash-free schema editing.

---

## Architecture

### Turley Vendor Migration (Session 0)
- Migrated all used pipeline code from `vendor/turley-pkg/` into `src/pipeline/` (buildSystemPrompt, buildImageCatalog, generateIdeas, extractAndEmitIdeas, streamIdeas, weatherContext, types)
- Migrated scanner code into `src/scanner/` (scan, generate)
- Removed turley from package.json, vercel.json, package-lock.json
- Deleted `vendor/turley-pkg/` entirely (net -1779 lines)
- Removed `node:fs`/`node:path` stubs from vite.config.ts
- `vendor/site-builder-foundation-pkg/` remains untouched (separate spinoff plan)

### Prompt Skill Files (Session 1)
- Created `/prompts/intent.md` — preflight prompt producing 3 position-specific compositional briefs (Quiet, Confident, Ambitious)
- Created `/prompts/design.md` — core design skill in 4 layers: Compositional Principles, Platform Materials, Craft Guardrails, Technology & Animation Posture
- Created `/prompts/technical-contract.md` — mechanical rules: HTML structure, schema variable authoring, Three.js conventions, JSON output format
- Prompts loaded via Vite `?raw` imports at build time (no runtime filesystem)
- Added `*.md?raw` type declaration to `src/vite-env.d.ts`

### Intent Preflight (Session 2)
- New `src/pipeline/generateIntent.ts` — 3 parallel isolated Haiku calls, one per position
- Each position gets its own call so the model can't anchor to what it wrote for other positions (diversity through isolation)
- Uses structured outputs (`output_config.format` with JSON schema) — API guarantees valid JSON, no parsing/sanitizing needed
- Intent briefs go in the user message (not system prompt) to preserve prompt caching across generation calls
- `buildSystemPrompt.ts` rewritten as a lightweight assembler: reads design.md + technical-contract.md via `?raw`, appends site context + CSS vars + image catalog
- System prompt is identical across all 3 Sonnet generation calls — position 0 warms cache, positions 1-2 read at 0.1x cost

### Schema-to-DOM Live Binding (Session 3)
- `TabbedSchemaField` type extended with `binding`, `target`, `attribute`, `unit`, `role`, `options` fields
- InsertedSection applies schema changes per-field: tries v2 targeted DOM update first (flash-free), falls back to legacy string replacement if selector doesn't match
- CSS var bindings always run both paths: `setProperty` for instant update + legacy rebuild as safety net
- `inferBindings()` enriches parsed v1 schemas with v2 binding metadata in code (deterministic, never fails):
  - Image fields → attribute binding (src)
  - Text fields → textContent binding (querySelector)
  - CSS fields → cssVar binding (setProperty)
  - Unit inference from field name/value patterns
- Schema parser rewritten with brace-counting (handles nested v2 objects, old regex broke on first `\n}`)
- Schema parser also matches `const schema =` without `export` keyword

---

## Pipeline Resilience

### Retry Logic
- New `src/pipeline/fetchWithRetry.ts` — exponential backoff for 429 (rate limit), 529 (overloaded), 500 (server error)
- Respects `retry-after` header
- Abortable (honors AbortSignal during wait)
- Max 2 retries by default
- Wired into all 3 API call sites: intent preflight, generation, transform

### Error Handling
- Intent preflight: structured outputs eliminates JSON parsing failures entirely
- Generation SSE: overloaded errors now surface instead of being silently swallowed (fixed inverted catch condition)
- Transform: 90s timeout added (was unbounded), errors logged to console (TODO: surface in UI)
- Partial idea position tagging: streaming partials tagged with request position to prevent carousel slot collisions

---

## Generation Quality

### Cardinal Rule
- "Positions modulate HOW something is built, not WHETHER the core request is fulfilled"
- If user asks for a game, all 3 slots are a game — Quiet is a clean minimal game, not a static image about a game
- Content must fill the section at 1200px wide, never miniaturized into empty space

### Three.js Production Checklist
- Full recipe added to design.md Layer 4: renderer defaults (ACESFilmicToneMapping), material/lighting minimums (3-point setup), camera rules (FOV 35-50, lerped mouse), image plane approach, scene atmosphere, post-processing (restrained bloom), HTML overlay requirement, animation patterns
- All with inline code examples

### Blend Modes
- Added to design.md Layer 3 as a compositional technique for overlapping elements
- `multiply`/`screen` for hover-triggered image overlaps, `luminosity`/`color` for photo unification, `difference` for text legibility
- Restraint rules: one blend mode per section max, never on readable body text

### Asymmetric Padding
- Replaced symmetric `padding-block: clamp(8rem, 15vh, 16rem)` with asymmetric `padding-top: clamp(4rem, 8vh, 8rem); padding-bottom: clamp(2rem, 4vh, 4rem)`
- Top breathes on section entry, bottom hugs content's natural ending
- Applied in both design.md and technical-contract.md

### Position Spectrum
- Reduced from 6 positions to 3: Quiet (0), Confident (1), Ambitious (2)
- Carousel updated from `[0, 2, 4]` to `[0, 1, 2]` mapping

---

## UI Fixes

### Carousel
- IdeaCard click: added `stopPropagation` to prevent canvas `onDeselectBlock` from swallowing card selection events
- Position mapping: updated from old 6-position indices to new 3-position

### Section Visibility
- 600px fallback height at 2s for sections that fail to measure (broken Three.js, missing images)
- Measurement starts at 100ms (was 500ms) with retries at 100, 300, 600, 1000, 2000ms

### Editor Panels
- ContentPanel and SchemaPanel render `select` type as dropdown with options
- `image` type renders as text input (same as string)
- `field.label` guarded with fallback to fieldKey (Haiku sometimes omits labels)
- Empty code strings silently return null (no console noise for hero block)

---

## Known Limitations / Future Work

### Blocked on Infrastructure (documented in TODO.md)
- **Platform-aware editor controls** (ProUIforBots vision) require CSS infrastructure in `wrapSrcdoc()`:
  - Section theme CSS mapping `data-section-theme` to colors
  - Typography class CSS for `heading-1` through `heading-4`, `paragraph-1` through `paragraph-3`
  - Button tier CSS for `button-primary`/`secondary`/`tertiary`
- Until built, v1 schema approach (inline styles + CSS vars) is the correct interim
- `inferBindings()` ready to detect and promote platform controls once CSS exists

### Known Rough Edges
- "tabs" ghost text in editor panel (cosmetic, source unidentified)
- Transform errors not surfaced in UI (console only, marked TODO)
- Section diversity narrower than old 6-position pipeline (prompt tuning ongoing)
- Color editing works via legacy path but causes flash (v2 flash-free path works when Haiku generates `var()` references)

### Cost Profile
- ~$0.03 added per generation for intent preflight (3 Haiku calls with structured outputs)
- Prompt caching restored — system prompt shared and cached across 3 Sonnet generation calls
- Net cost roughly equivalent to old Turley pipeline

---

## Commits (oldest → newest)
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

# HANDOFF.md — beacon-pages branch

Context document for the next Claude session picking up this branch. Read top to bottom before touching code.

---

## Where things live

- **Worktree:** `/Users/prodriguez/dev/code-canvas-pro/.claude/worktrees/river-seam-refactor`
- **Branch:** `beacon-pages` (off `river-seam-refactor`, which is off `main`)
- **Pushed to both:**
  - `origin/beacon-pages` → https://github.com/peteydotco/last-mile/tree/beacon-pages
  - `sqsp/beacon-pages` → https://github.com/prodriguez-sqsp/last-mile/tree/beacon-pages
  - Both at SHA `5c1ba9d` as of this handoff.
- **Dev server:** `npm run dev -- --port 5177` from the worktree. HMR is active.
- **Authoritative plan:** `~/.claude/plans/alright-well-let-s-talk-playful-creek.md` — read this first if you're unfamiliar with the multi-phase plan.
- **Session notes (running, agent-maintained):** `/Users/prodriguez/.claude/jobs/35139e5a/SESSION_NOTES.md` — chronological log of every fix; useful for "why did we make this decision" lookups.

---

## Phase 1 — COMPLETE (10 commits on this branch)

All sub-phases shipped, committed, pushed.

### Commit timeline

| SHA | Phase | Summary |
| --- | --- | --- |
| `5bfa2f0` | 1.0.b | useDiscoveredSeams hook (pre-existed on the branch) |
| `026246f` | 1.0 final | Foundation refactor a+c+d+e+f+g — composite seamKey, SeamRail, single rAF loop, PreviewMode CSS parameterization, demoOverrides stub, docs |
| `48da139` | 1.0 followup | Inserted sections as first-class topology nodes (orderedIds + topo-sort + canvas wheel fix) |
| `9590472` | 1.0 followup | Page-swap scroll-to-top, Ask Follow Up vanish + duplicate fixes, theme bleed batching |
| `8ad01f5` | 1.0 polish | Unify ESC (homeSeamKey removed), hover delay fix, ResizeObserver on dividerWrapperRefs, skeleton staggered exit, scrim tint preservation |
| `f997d95` | 1.1 | Interior pages (ProductDetailPage + ProgramsPage + shared.tsx ported from lastmile-demo, scaffolding stripped, sitePages extended, App.tsx page-body branch added, homepage Club Fitting nav wired) |
| `0e0154a` | 1.2 | Generalized seam mounting via `renderSeamedSections(sections)` in SiteCanvas; nav wire-up (Programs link → river-programs, brand wordmark → home); Option A pageId scoping ('river' as site identifier across home/PDP/Programs) |
| `0b02554` | 1.3 | SiteToolbarV2 ported (full Figma redesign of toolbar with AI glyph + Beacon affordance); Debug panel infrastructure (⌘⇧D); Credit Wallet removed by default (gated behind `debugFlags.creditWallet`) |
| `71f0dc0` | 1.4 | BeaconChat + ParticleSphere ported; reducer (idle/awaiting-response/showing-chips/branching); evaluateBeaconResponse per-page keyword maps; nearestSeamToViewportCenter helper; Site Styles shell pattern (inset bg, grout, rounded corners, drop shadow — mutual exclusivity with Site Styles); Homepage FAQ section between Client Stories and Free Club Fitting per Figma 144:3149 |
| `5c1ba9d` | 1.5 | demoOverrides real lookup ported from lastmile-demo (Club Fitting comparison-chart script — 3 hand-crafted variants); stubs for Home + Programs; visual polish (bg `#fffaef`, padding 64px top+bottom with `!important` to beat foundation cascade) |

### Architectural rules (don't undo without thinking hard)

1. **Composite seamKey** (`${pageId}::${aboveId}::${belowId}`) replaced numeric `dividerIndex`. Keys are stable across DOM-order shifts.
2. **Option A pageId scoping** — all River pages (home, PDP, Programs) share `pageId === 'river'` in seam keys. Section IDs differ per page, so insertion state coexists in global `insertedSections[]` but only renders on the matching page (because `above`/`below` IDs only exist when that page is mounted).
3. **Generalized seam mounting** via `renderSeamedSections(sections)` in `SiteCanvas` (`App.tsx:~3569`). Each page declares a `SeamedSectionEntry[]` list (id + render fn). Topo-sort uses Kahn's algorithm over RIVER_SECTIONS + inserted-section edges. Footer is rendered OUTSIDE the seamed list on interior pages to avoid cross-page id collisions (only `river-footer` would collide today).
4. **`renderInsertedSectionInline`** is defined below `renderSeamedSections` — TDZ-safe because it's only called from JSX. A future refactor that invokes `renderSeamedSections` at declaration-time would hit TDZ.
5. **ESC unified path.** No more `homeSeamKey` shortcut. ESC always routes through `setIsCarouselExiting(true)`; when `ideas.length === 0`, the skeleton-card staggered scale-down animation plays via the `exiting` prop, then the gap collapses. The scrim tint lives on the SeamRail gap container (`background: var(--scrim-bg, #fdf6f6)`) so it persists across IdeaCarousel unmount.
6. **Site Styles + Beacon mutual-exclusivity.** `isInsetChromeOpen = isSiteStylesOpen || beaconOpen` drives the inset chrome (App.tsx around line 1247). Opening Beacon closes Site Styles; opening Site Styles calls `handleBeaconClose`. Close paths don't cross — no oscillation risk.
7. **AI glyph hidden when Beacon is open.** SiteToolbarV2:390 unmounts the entry pill via `{!isBeaconOpen && <AIChatEntrypoint .../>}`. Right-aligned cluster reflows naturally.
8. **PageNameDropdown menu + backdrop portal to body** (z-index 9998/9999) so they stack above the GSD orb (also portaled, z-index 50). Backdrop absorbs hover so canvas elements can't activate while the dropdown is open.
9. **Inserted-section dividerKey is pre-insertion** (`${pageId}::${aboveId}::${belowId}`). After insertion, that seam splits into two new seams. Ask-Follow-Up rebuilds the LIVE upper-flanking seam via `buildSeamKey(pageId, decodedAboveId, section.id)` to set `previewState.seamKey`. River-branch seam keys are derived from `orderedIds` (the topo-sort), NOT `seamByAboveId` — that derivation broke when `renderInsertedSectionInline` returned null during Ask Follow Up.
10. **demoOverrides padding pattern.** Inline padding on the section gets cascade-beaten somehow (still not 100% nailed down). The fix is a `[data-cf-variant="…"][data-section-theme] { padding: … !important; }` rule in the `<style>` block — same `!important` pattern used for `background`. Tweaking padding requires updating BOTH the inline value AND the `!important` rule.
11. **Debug flags** live in `src/utils/debugFlags.ts` (localStorage-backed). Add a key to the `DebugFlags` interface + a default in `DEFAULTS` + a row in `TOGGLE_ROWS` to expose a new toggle. Currently has `creditWallet` (default false).

### Known-fragile areas

- **Cross-page section-id collision.** The orderedIds topo-sort treats `allIds = sections.ids ∪ insertedSections.ids`. If a section id appeared in two pages' lists, an insertion adjacent to it on page A would also render on page B. Only `river-footer` would collide today — that's why interior pages render `<RiverFooter />` OUTSIDE `renderSeamedSections`.
- **`RiverFooter` ships `<FluidStyles />` alongside `<FooterSection />`** (RiverHomepage/index.tsx:~100). Required for cross-page reuse — without it, `.river-fluid` / `.river-h2` / `.river-eyebrow` aren't defined when the footer is consumed standalone. Duplicate `<style>` tags on the homepage (which already has FluidStyles mounted) are inert.
- **`.chat-glow-wrap` selector** — global; must be scoped by anchor match or it grabs the wrong pill during seam handoffs (see prior chip-row-jump bug).
- **PDP `headerForeground`** — needs explicit `#191a1a` because the transparent River header would otherwise show white text on the cream PDP canvas bg. Set in `SITE_PAGES['river-pdp'].content.headerForeground`.
- **rAF perf** — `seamAnchors` re-measure on scroll/resize/ResizeObserver can log `'requestAnimationFrame handler took 292ms'` violations under many-seam topologies. Logged for Phase 2 throttle pass. Not blocking.
- **Site Styles open-state geometry** — toolbar is 58px tall in SiteToolbarV2 vs vendor's 56px. PageNameDropdown wrapper (height 56, top 0) still covers the center text band; the bottom 2px is bare `SURFACE_BASE` matching `BG_BASE` so there's no visible seam.
- **demoOverrides inline padding override.** Don't trust inline padding to apply on the section root inside the iframe — the foundation's cascade beats it somehow. Use the `[data-cf-variant=…][data-section-theme] { padding: … !important }` pattern.

---

## Phase 2 — Demo polish (deferred, NOT blocking)

Per `~/.claude/plans/alright-well-let-s-talk-playful-creek.md` lines 247-252. Pick whichever the user prioritizes; they're independent.

### Items in priority order (user-implied)

1. **BeaconChat response typewriter-reveal (~600ms).** Currently when the reducer transitions `awaiting-response → showing-chips`, the response text appears all at once. Phase 2 reveals it character-by-character over ~600ms (like ChatGPT streaming), then the branch chips slide in. The reducer + transitions are inlined in App.tsx around :413 (Phase 1.4 commit). Add a ~30-50ms-per-char `setInterval` in the BeaconThread component (or wherever the response text renders) keyed on the response string changing. The chips render conditionally on a "revealed === full text" flag.

2. **Per-page `*.context.json` for `river-pdp` and `river-programs`.** Today interior pages inherit the homepage's `riverContext` via the SITE_PAGES entries reusing `contextJson`. Phase 2 authors dedicated context files (image catalog + brand voice + per-page section vocabulary) so the LLM — when NOT short-circuited by demoOverrides — generates page-tailored content. PDP context: product photos, fittings, indoor studio shots, club imagery. Programs context: lesson packages, course photography, instructor portraits. Reference: the existing River `riverContext` JSON for shape.

3. **Programs page seams beyond seam 1.** The demo script may only target one Programs seam to satisfy the demo (the filters-row seam, per the plan). If it grows to use seams 2+, wire them through `programsSections` (in ProgramsPage.tsx). Generalized seam infra from Phase 1.2 already supports this — interior pages declare their own section lists and get seams between every adjacent pair.

4. **`/rams` skill against BeaconChat + SiteToolbarV2** — **SKIP for now** per user direction. Run this if/when accessibility + visual review is needed pre-launch.

---

## Open polish items still on the user (unverified visually or pending decision)

These surfaced during the Phase 1 build but the user didn't OK them definitively. Don't proactively change without confirming.

- **PDP hero image** — currently `RIVER_PROD_CLUB` (outdoor course shot). Figma spec at node 133:2867 shows an indoor TV+mats studio. User's call which to keep.
- **CTA banner image** — currently `RIVER_CTA_IMAGE` (golf flag on green). Compare to the Figma course panorama; user may prefer a downloaded local asset like we did for the founder + reviews images.
- **Founder body copy** — agent-written placeholder (2 paragraphs) because the Figma spec didn't include actual copy for that section (only typography + the 3 metadata stats). User should review/replace before launch.
- **Full Programs page visual sweep** — the Programs page (river-programs) has rendered without crash and hero image bleeds up under header, but the user hasn't done a thorough visual pass. Worth a sweep.

---

## Phase 3 — Post-demo / deferred (`alright-well-let-s-talk-playful-creek.md` lines 254-261)

Out of scope until after the demo. Listed here for awareness:

- Replace `AIGlyphIcon` with new Beacon glyph + state assets (default/thinking/error/awake)
- Replace orb glyph used by divider system with new Beacon glyph
- Real Fluid Engine chip handler (currently just black-confetti)
- Replace canned `evaluateBeaconResponse` with a Haiku API call (gate on network reliability)
- Real router when we cross >4 pages or need shareable URLs (currently activePageId-based)
- The annotated ESC short-circuit Phase 3 item — **already resolved** in Phase 1.0 polish (homeSeamKey removed)

---

## How to spin up

```bash
cd /Users/prodriguez/dev/code-canvas-pro/.claude/worktrees/river-seam-refactor
# Dev server (HMR)
npm run dev -- --port 5177
# Visit http://localhost:5177
```

### Pre-flight checks

```bash
npx tsc --noEmit   # Expect only baseline src/scanner/scan.ts errors (node:fs / node:path / implicit any). Anything else is new.
npx vite build     # Should clean-build in ~1s
```

### Page-switching during dev

The page switcher (toolbar center) cycles `river` / `river-programs` / `river-pdp` / `raquel`. Programmatic equivalent:

```js
localStorage.setItem('code-canvas-pro:active-site-page', 'river-pdp')
location.reload()
```

`river-pdp` reads `code-canvas-pro:river-pdp-slug` (default `'club-fitting'`) for the active product.

### Trigger demoOverrides (Phase 1.5 demo)

On `river-pdp`, open any seam chat → prompt `"comparison chart"` or `"compare"` → 3 hand-crafted variants stream instantly into the carousel.

### Trigger BeaconChat

Click the AI glyph in the toolbar right-cluster. Submit a prompt → typing dots → response + 2 branch chips ("Fluid Engine" / "Custom Code"). "Custom Code" closes Beacon, scrolls to nearest seam, opens its chat with the prompt pre-submitted. "Fluid Engine" closes Beacon + black-confetti.

### Debug panel

`⌘⇧D` (or `Ctrl+Shift+D` on non-Mac) — toggles the floating bottom-right debug panel. Currently: `creditWallet` toggle (default false; turning on re-mounts the toolbar credit pill).

---

## Conventions for the next session

1. **Use git worktrees if your work isolation needs it.** The `river-seam-refactor` directory IS already a worktree off `main`.
2. **Don't commit speculatively** — confirm with the user before checkpointing.
3. **Spawn child agents** (`claude --dangerously-skip-permissions -p "..."`) for heavy investigative or implementation work. Children don't see the parent conversation, so prompts must be self-contained.
4. **Read SESSION_NOTES first** (`/Users/prodriguez/.claude/jobs/35139e5a/SESSION_NOTES.md`) for chronological "what was tried, what failed, why we landed here" context.
5. **Memory pointers** the user maintains in `/Users/prodriguez/.claude/projects/-Users-prodriguez-dev-code-canvas-pro/memory/`:
   - `project_active_branch.md` — pre-handoff state; UPDATE THIS WHEN BRANCHES SHIFT.
   - `reference_sqsp_remote.md` — sqsp remote info + auth conventions.
   - `feedback_root_cause_first.md` — diagnose before patching after 1-2 failed attempts.
   - `feedback_figma_specs.md` — use Figma MCP `get_design_context` / `get_screenshot` for specs, not screenshots.
   - `feedback_clarkson_is_product_chrome.md` — Clarkson is editor surface only; section content inherits per-site typography.
   - `feedback_orb_tracks_lower_seam.md` — historical (resolved by topology rework); see fragile-areas note above for the current model.

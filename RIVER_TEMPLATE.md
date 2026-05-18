# River Template — Per-page architecture

A second site page ("Home" / River Golf Training) lives alongside the original Adrienne Raquel page. Selecting one in the Page Name dropdown on the SiteToolbar swaps **everything**: the active `ThemePack` pushed into `useSiteThemes`, the in-canvas brand wordmark + nav, the section content, and the AI generator's site context.

This doc explains how the swap propagates and what's outstanding.

## Read order on cold start

1. `src/utils/sitePages.ts` — page registry. `SitePage` = `{ id, themePack, content }`. `PageContent` carries the brand wordmark, nav items, hero copy, and `starterSuggestionPools` for the chat row. The hook helpers (`useSitePage`, `loadActivePageId`, `saveActivePageId`) and the `SitePageContext` provider live here too. **Adding a third page = filling every field of `PageContent`; the type system enforces it.**
2. `src/components/RiverHomepage/index.tsx` — the 7 River sections (Hero, ValueProps, Testimonial, Programs, Instructor, Stories, Offer, Footer). Built on a `FluidStyles` block that mirrors Squarespace's 24-col fluid-engine grid. Splits into `RiverHero`, `RiverAfterDiv1`, `RiverAfterDiv2` exports so `App.tsx` can interleave divider seams between sections (see "N-divider refactor" below). Each `Section` sets `data-section-id={id}` — load-bearing for the divider anchor effects.
3. `src/components/PageNameDropdown/index.tsx` — overlay positioned over the foundation's SiteToolbar page-name button. Click toggles between pages, persists to localStorage, fires `setPack` on the theme state.
4. `river.context.json` + `turley.context.json` (at repo root) — per-page LLM context. Each holds `llmContext` (brand voice prose), `cssVariables` (token reference list the LLM consults), and `imageDescriptions` (asset catalog scoped to that page's `/public/...` directory). **The generator only sees the active page's context** — see `useIdeaGeneration(apiKey, siteContext?)`.
5. `src/App.tsx` (search for `activePageId`) — the wiring. Active page picks ThemePack → `setPack`; picks SiteContext → `useIdeaGeneration`; picks scrim tints → CSS vars on body; picks divider 1 anchor selector via `isRiverActive`.

## How the swap propagates

Set `activePageId` (state in `App`, persisted to localStorage under `code-canvas-pro:active-site-page`) and these effects fire:

| Layer | Effect |
|---|---|
| Theme tokens | `themeState.setPack(activePage.themePack)` writes palette + fonts + button shapes to body CSS vars via the foundation. |
| Section content | `pageContent.brandWordmark === 'river'` switches the in-canvas header layout (centered wordmark, bordered "Book a Lesson" CTA) and selects `<RiverHero/AfterDiv1/AfterDiv2>` vs the Raquel hero/split JSX. |
| Generator context | `generatorSiteContext = activePageId === 'river' ? riverContextJson : turleyContextJson` is passed to `useIdeaGeneration`. Image catalog `useMemo` depends on `context.imageDescriptions`, so it recomputes on swap. |
| Scrim + shimmer | `useEffect` on `activePageId` writes `--scrim-bg`, `--shimmer-a`, `--shimmer-b` to `document.body`. IdeaCarousel + App ThinkingStatusRow read these via `var(--scrim-bg, #fdf6f6)` so Raquel keeps its warm-pink defaults, River shows pale sage. |
| Divider 1 anchor | `divider1Selector = isRiverActive ? '[data-section-id="river-value-props"]' : '[data-section-id="split"]'`. Same JSX (`renderDividerSeam(1, ...)`), different target. |

## N-divider refactor — phase 1 (3 seams in River)

The inline divider-1 machinery (inserted sections + FloatingBlurScrim + gap div + carousel + PreviewMode + GSD + addSectionMenu) was extracted into `renderDividerSeam(idx, anchor, chatOpen, setChatOpen)` inside `SiteCanvas`. Same source now powers every seam.

3 wired seams in River:

| idx | Seam | Anchor target |
|---|---|---|
| 0 | header ↔ hero | `[data-section-id="river-hero"]` |
| 1 | hero ↔ value-props | `[data-section-id="river-value-props"]` |
| 2 | testimonial ↔ programs | `[data-section-id="river-programs"]` |

Each seam:
- Mouse-proximity tracked via global `mousemove` listener that reads `--gsd-d{N}-anchor-y` and updates `nearSeamByDivider: Set<number>`. The 2px `#0072f0` edge-to-edge seam line and the closed-state Add Section / orb both fade in via this set.
- Supports the full chat pipeline: prompt → 3 thumbs → preview → commit. `insertedSections.filter(s => s.dividerIndex === idx)` places committed sections at the right seam in DOM order.
- Per-divider state lives in `App.tsx`: `divider0Anchor`, `divider0ChatOpen`, `divider2Anchor`, `divider2ChatOpen` mirror the existing `divider1*` scalars. `useDividerAnchor(idx, selector, enabled, setAnchor)` wraps the rAF scroll listener + writes `--gsd-d{N}-anchor-x/y` to body.

**Raquel branch is untouched** — its divider 0 stays inert (`{!isRiverActive && (...)}`), its divider 1 now flows through the shared helper but with `divider1Anchor` pointing to `[data-section-id="split"]`. Same behavior as before, single source of truth.

## Outstanding items

### Phase 2 dividers — remaining 5 seams in River
One-liner per seam now that `renderDividerSeam` exists; the state plumbing (anchor + chatOpen) is the only new code per seam.

- [ ] div 3: value-props ↔ testimonial
- [ ] div 4: programs ↔ instructor
- [ ] div 5: instructor ↔ stories
- [ ] div 6: stories ↔ offer
- [ ] div 7: offer ↔ footer

For each: add `divider{N}Anchor` + `divider{N}ChatOpen` state, register a `useDividerAnchor(N, selector, isRiverActive, setter)` call, drop `{renderDividerSeam(N, ...)}` between the right sections in the River branch, grow `dividerWrapperRefs` from 3-slot to 8-slot.

### Optional cleanup
- [ ] **Raquel header/hero seam** — currently inert (AddSection+orb confetti only). Could migrate to `renderDividerSeam(0, ...)` for full chat parity with River.
- [ ] **Testimonial layout polish** — grid spacing in `Testimonial` was hand-set against the source screenshot; another pass against the demo would tighten letter-spacing of the pull quote and the right-column stat row.
- [ ] **`mutable-exploring-pearl.md`** at `~/.claude/plans/` describes phase 1 (shipped). Safe to delete.
- [ ] **`prompts/intent.md` example brand frame** still names Adrienne ("*Adrienne Raquel evokes film grain…*"). It's clearly framed as an example, but a neutral generic brand would keep the shared prompt fully site-agnostic.

## Gotchas

1. **`data-section-id` is load-bearing** — the `Section` component in `RiverHomepage` MUST set `data-section-id={id}` on the inner `<section>` element. The divider anchor effects use `document.querySelector('[data-section-id="river-X"]')` to position the GSD. If you forget the attribute, anchors stay empty and the GSD renders without a seam target. (This was hit during phase 1 — fixed at `b1cae96`.)
2. **Header z-index for the hero photo bleed** — `bgImageBleedTop={80}` on the Hero section makes the hero photo extend up 80px above the section's logical top, into the header's vertical area. The header in `App.tsx` MUST have `zIndex: 10` so it paints above the bleed-up image (which paints later in DOM order). Without the z-index lift, nav text disappears under the photo.
3. **Don't try to reuse the inert divider 0 wrapper for River** — it's wrapped in `{!isRiverActive && (...)}` and points at confetti handlers, not the chat pipeline. River gets `renderDividerSeam(0, ...)` rendered separately inside its branch.
4. **Page Name dropdown is layered above SiteToolbar via `zIndex: 10000`** — required to clear the canvas-side Add Section divider stack (which sits at zIndex 200) and the persistent orb portal at body level. Don't lower it.
5. **Generator context replacement is full, not additive** — when River is active, `imageCatalog` is rebuilt from `riverContextJson.imageDescriptions` only. Adrienne's assets are not visible to the LLM at all. If you want shared assets (logos, generic placeholders), they need to be duplicated into both context files or moved to a shared `/public/common/` and listed in both.
6. **Shared system prompts (`prompts/*.md`) are site-agnostic** as of `03cad23` — anti-pattern examples use neutral generics (`#FF0000`, `'Arial'`, `custom-section`). Don't reintroduce Raquel-specific tokens into these files; per-page tokens belong in the `*.context.json` files only.
7. **Page localStorage key** is `code-canvas-pro:active-site-page` with values `'raquel' | 'river'`. Default on first load = `'river'` (via `DEFAULT_PAGE_ID` in `sitePages.ts`).

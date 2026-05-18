# CLAUDE.md — Project context for Claude Code

## What this is

A prototype of Squarespace's next-generation Code Block — a multi-file, React-aware component editor with live preview, schema-driven design controls, and site theme token injection.

## Key files to read first

- `README.md` — Architecture overview and component map
- `DESIGN_SPEC.md` — Visual spec captured from Figma (screenshots + layout details)
- `prompts/schema-contract.md` — Authoring schema grammar + ProUIforBots compliance rules (loaded into the LLM system prompt)
- `prompts/design.md` + `prompts/technical-contract.md` — LLM-facing craft + mechanical contracts for section generation
- `src/types/schema-extensions.ts` — `TabbedSchemaField` + `ContainerStyles` data model (the current `AnySchemaField` union and binding metadata live here)
- `src/pipeline/` — LLM generation pipeline (intent preflight → schema-first idea emission → streaming JSON parser)
- `src/utils/ideaToComponent.ts` + `sanitizeSectionBackground.ts` + `sectionThemeAssignment.ts` + `canonicalizeImageUrls.ts` — post-ingest transforms and safety rails
- `src/App.tsx` schema-apply effect — where schema field values are routed to the iframe DOM via `applyBinding()`
- `GENERATE_SECTION_DIVIDER.md` — **Read before touching the chat / orb / split-mode experience, the starter-suggestion chip row, or anything involving divider indices.** Architecture guide for `src/components/GenerateSectionDivider/` — load-bearing patterns (persistent-orb, portal-to-body, CSS-var anchor), 8-state machine, integration touchpoints with App.tsx, gotchas to avoid (including **G15** — chip cleanup MUST soft-stop, not hard-cancel, or the multi-line ghost-type loop returns; and **G16** — divider indices are insertion-order, not visual-order, so don't renumber), and how-to-extend (migrating divider 0, adding new seams, removing the legacy `TravelOrb`/`FollowUpChatPill`). For the historical session log of *why* this was built, see `CHANGELOG-generate-section-redesign.md`.
- `src/utils/sitePages.ts` — page registry for the Raquel ⇄ River template swap. Each `PageContent` bundles theme pack + brand wordmark + hero copy + **starterSuggestionPools** (per-page chip suggestions for the floating chat row). Adding a new page means filling every field including the suggestion pools; the type system enforces this.
- `RIVER_TEMPLATE.md` — **Read before touching the page swap, adding a new site page, extending the divider seams beyond phase 1, or changing the per-page LLM context.** Covers how `activePageId` propagates through ThemePack / SiteContext / scrim CSS vars / divider 1 anchor selector, the `renderDividerSeam(idx, ...)` helper that powers all 3 River seams (and Raquel's divider 1), the per-page `*.context.json` model that scopes the AI generator's image catalog + brand voice, outstanding phase-2 dividers (5 more seams in River), and load-bearing gotchas (data-section-id requirement, header z-index for hero bleed-up, full-not-additive context replacement).
- `PREVIEW_MODE.md` — **Read before touching `src/components/PreviewMode/`, `src/utils/iframeElementInteraction.ts`, the `composeRefinementPrompt` path, or anything that wires the preview overlay into the divider 1 gap.** Covers the iframe-ready handshake (race-free activation), capture-phase mousedown for annotation hit-testing, anchor-preventDefault guarantee, CSS pointer-events specificity guard for overlays inside `[data-divider="1"]`, pin positioning model (absolute siblings of iframe, not portaled), `lastGoodHtmlRef` snapshot during regen, `injectedIdea` flow for Ask Follow Up, per-variant `_partial`-driven `isRegenerating`, and refinement-prompt layout-preservation contract.

## Tech stack

- React 18 + TypeScript
- Vite
- Monaco Editor (@monaco-editor/react) for the code editor pane
- No CSS framework — use CSS modules or inline styles, matching Rosetta patterns

## Rosetta design system

Squarespace's internal design system. Reference the Rosetta docs site (open in browser tab) for:
- Component APIs (buttons, tabs, inputs, dropdowns, toggles)
- Token values (colors, spacing, typography, radii)
- Interaction patterns (hover, focus, active states)

When Rosetta components aren't available, approximate them with clean, minimal implementations that match the visual language: sharp corners or very subtle radii, neutral grays, clear hierarchy through weight and size rather than color.

## Schema contract pattern

Sections ship with an authoring schema as a sibling of `htmlContent` in the LLM's response. The schema drives both the Content and Design tabs of the section editor — it's the source of truth for what the user can edit, and it's generated in the same LLM call as the HTML (not reverse-engineered later).

Each field has:
- A type: `string`, `number`, `boolean`, `select`, `color`, or `list` (with `itemSchema` for repeating items)
- A `binding` — `textContent`, `attribute`, `cssVar`, or `class` — telling the runtime how to apply edits to the iframe DOM
- A `target` selector (usually `[data-schema='fieldName']`, or `[data-list-item]` for wrapper-scoped per-item class variants)
- A `tab` (`content` or `design`) that routes the control to the right panel

The canonical grammar and ProUIforBots compliance rules (max 6–8 fields per schema, locality of control via `component` tag, scan-first labels, semantic color roles, no universal layout properties) live in `prompts/schema-contract.md`, which is loaded into the LLM system prompt.

Runtime: `inferBindings()` in `src/utils/ideaToComponent.ts` enriches emitted schemas with default bindings (and fills gaps in legacy output); the schema-apply effect in `src/App.tsx` routes every field through `applyBinding()` to mutate the iframe DOM flash-free. A one-shot `[schema-verify]` diagnostic at schema-load warns if any `classMap` references CSS classes the section's `<style>` blocks don't actually define — catching "dead controls" where the LLM emits a variant field without the supporting CSS.

Legacy fallback: `useSchemaParser` (parsing `export const schema = {...}` from component code) is kept for older or malformed output, but the schema-first path is primary.

## Code style

- Functional components with hooks
- Named exports for sub-components, default export for main component
- Props destructured with schema defaults as fallbacks
- Minimal abstraction — prefer clarity over DRY in prototypes

## What NOT to do

- Don't add a CSS framework (Tailwind, styled-components, etc.)
- Don't over-abstract — this is a prototype, not production infra
- Don't add routing — the App shell handles view switching
- Don't stub with placeholder "TODO" components — build real implementations even if simple

# CLAUDE.md — Project context for Claude Code

## What this is

A prototype of Squarespace's next-generation Code Block — a multi-file, React-aware component editor with live preview, schema-driven design controls, and site theme token injection.

## Key files to read first

- `README.md` — Architecture overview and component map
- `DESIGN_SPEC.md` — Visual spec captured from Figma (screenshots + layout details)
- `src/types/schema.ts` — Core data model (schema system, file types, theme tokens)
- `src/hooks/` — Business logic (file management, schema parsing, theme tokens)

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

Components export `export const schema = { ... }` which defines:
- Typed props (string, number, color, boolean)
- Labels for CMS controls
- Default values (can reference CSS custom properties for theme-aware defaults)
- Constraints (min, max, step for numbers)

The SchemaPanel reads this schema and generates matching design controls.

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

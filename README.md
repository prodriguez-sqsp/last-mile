# Code Block Pro — Prototype

A prototype for Squarespace's next-generation Code Block: a multi-file, React-aware component editor with live preview, schema-driven design controls, and site theme token injection.

## Context

This replaces the existing Squarespace 7.1 Code Block (single inline HTML/CSS/JS embed) with a component-oriented development surface.

### Key concepts

- **Block Annotation Bar**: Inline toolbar when the code block is selected in the page editor. Contains a `</>` icon that opens the IDE modal, plus standard block editing tools (pencil for container design, transforms, etc.).
- **Full-Screen Dev View**: Split-pane IDE modal — code editor (left), live component preview (right). Preview renders in the active section's theme context.
- **Schema Contract**: Components export a `schema` object defining typed props with labels, types, defaults, and constraints. This schema generates CMS design controls automatically.
- **Theme Token Injection**: Site theme colors and font styles are available as CSS custom properties inside component code.
- **Multi-File Support**: Tab-based file management within a single component (index.tsx + supporting files).

### Future direction (not in scope now)

Vibe coding: prompt-to-code generation into the code block shell. The schema contract pattern provides the natural seam for this — generated code conforms to the schema API surface.

## Architecture

```
src/
├── App.tsx                    # Shell — routes between inline + fullscreen views
├── components/
│   ├── BlockAnnotationBar/    # Inline toolbar with </> entry point
│   ├── CodeEditor/            # Monaco-based editor pane
│   ├── ComponentPreview/      # Live render pane (right side of split)
│   ├── FileTabBar/            # Multi-file tab management
│   ├── TopBar/                # SAVE, EXIT, undo/redo, component name, breakpoints
│   ├── SchemaPanel/           # Design controls generated from schema parsing
│   └── ThemeProvider/         # Injects site theme tokens into preview iframe
├── hooks/
│   ├── useFileManager.ts      # Multi-file state (add, rename, delete, switch)
│   ├── useSchemaParser.ts     # schema object → control panel mapping
│   └── useThemeTokens.ts      # Theme color/font CSS variable injection
├── types/
│   └── schema.ts              # Schema type definitions
└── styles/
    └── tokens.css             # Rosetta token approximations (replace with real tokens)
```

## Setup

```bash
npm install
npm run dev
```

## Design Reference

- Figma file: (add MCP link when available)
- Rosetta design system: (internal, VPN-gated)
- Screenshots captured in DESIGN_SPEC.md

## Working with Claude Code

This project is designed to be built iteratively with Claude Code. Key context files:

- `DESIGN_SPEC.md` — Visual spec captured from Figma screenshots
- `README.md` — This file (architecture + concepts)
- Rosetta docs — Open in a browser tab and reference via Claude Code's web context

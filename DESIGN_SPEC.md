# Design Spec — Code Block Pro

Captured from Figma screenshots. Update with MCP-pulled detail when available.

---

## 1. Inline Block View (Block Annotation Bar)

The code block appears in the Squarespace page editor as a standard content block. When selected, a **block annotation toolbar** floats above/below the block.

### Toolbar layout (left to right)

| Icon | Function |
|------|----------|
| `</>` | **Opens IDE modal** (full-screen dev view) |
| Pencil | Opens standard block editor (container design options) |
| ✕ | Close/dismiss |
| T (typography) | Text settings |
| Frame/layout icon | Container/layout settings |
| Grid icon | Grid/alignment |
| Duplicate | Duplicate block |
| Copy | Copy block |
| Trash | Delete block |

### Visual treatment
- Dark background toolbar, light icons
- Rounded pill shape
- Floats with the block selection — not fixed to viewport
- Block content shows the rendered component output inline on the page

---

## 2. Full-Screen Dev View (IDE Modal)

Split-pane layout: code editor left, live component preview right.

### Top Bar

**Left cluster:**
- **SAVE** button (filled/dark, high emphasis)
- **EXIT** button (text-only, lower emphasis)
- Undo / Redo arrows

**Center:**
- Component name dropdown (editable, shows current component name)
- History/clock icon (version history)

**Right cluster:**
- Responsive breakpoint toggles: desktop | tablet | mobile (device icons)
- Theme/paint bucket icon (toggle theme context?)
- Play/run icon (execute/refresh preview)

### Code Editor Pane (Left)

**File tab bar:**
- Active file shown as tab: `</>  index.tsx`
- Refresh icon (re-run)
- `+` icon (add new file)
- Settings/filter icon (sliders — likely editor prefs or file management)

**Editor:**
- Dark theme (dark background, syntax-highlighted code)
- Line numbers in left gutter (muted color)
- Monospace font
- Standard code editor behavior (Monaco or similar)

**Visible code pattern:**
```tsx
import React, { useRef, useCallback } from 'react'

export const schema = {
  image: {
    type: 'string',
    label: 'Image',
    defaultValue: 'https://images.unsplash.com/...'
  },
  size: {
    type: 'number',
    label: 'Size',
    defaultValue: 300,
    min: 100,
    max: 600,
    step: 10
  },
  cornerTop: {
    type: 'color',
    label: 'Corner Top',
    defaultValue: 'hsl(var(--lightaccent-hsl))'
  },
  cornerBottom: {
    type: 'color',
    label: 'Corner Bottom',
    defaultValue: 'hsl(var(--accent-hsl))'
  },
  overlay: {
    type: 'color',
    label: 'Overlay',
    defaultValue: 'linear-gradient(135deg, hsla(var(--lightaccent-hsl), 0.4), h...'
  },
  droplet: {
    type: 'color',
    label: 'Droplet',
    defaultValue: 'radial-gradient(circle, transparent 25%, hsla(var(--lightacc...'
  }
}

export default function HeroImage({
  image = schema.image.defaultValue,
  size = schema.size.defaultValue,
  ...
```

### Component Preview Pane (Right)

- Renders the component live
- Background matches the **active section theme** the block is placed in
- In the screenshot: pink/rose background with a portrait photo — the HeroImage component
- Preview is responsive to breakpoint toggles in the top bar
- No chrome/border around the preview — it fills the right half

---

## 3. Schema System

The `export const schema` object is the contract between the component code and the CMS design controls.

### Supported schema field types (observed)

| Type | Properties | Generates |
|------|-----------|-----------|
| `string` | label, defaultValue | Text input |
| `number` | label, defaultValue, min, max, step | Slider or number input |
| `color` | label, defaultValue | Color picker (supports CSS custom properties, gradients) |

### Theme token integration

Color defaults reference site theme CSS custom properties:
- `var(--lightaccent-hsl)` 
- `var(--accent-hsl)`
- These are injected from the active site theme, so the component adapts to whichever section it lives in

---

## 4. Design Panel (Right Panel — Inline View)

When editing the block via the pencil icon (not the IDE), a **Design / Animation** panel appears:

### Tabs
- **Design** (active)
- **Animation**

### Design controls (Transforms section)
- Opacity: 100%
- Rotate: 0°
- Offset: X 0px, Y 0px
- Skew: X 0°, Y 0°
- Anchor: 9-point grid selector

### Appearance section
- Background: toggle (off by default)
- Stroke: style selector (none, solid, dashed)
- Blend Mode: dropdown (Normal)
- Blur: toggle (off by default)

---

## 5. Open Design Questions / TODOs

From the Figma annotation notes:
- [ ] Syntax color mapping (syntax highlighting theme)
- [ ] High contrast for greater visibility
- [ ] Tapped states for (+) and File dropdown
- [ ] KB shortcuts
- [ ] Full screen view & dark theme
- [ ] ERROR state (h/o Raishan)

---

## 6. Color & Typography Tokens (Placeholder)

_Replace with Rosetta tokens when available via design system docs._

### Approximate palette (from screenshots)
- Editor background: ~`#1e1e1e` (dark)
- Editor gutter text: ~`#858585` (muted)
- Top bar background: ~`#ffffff`
- Top bar text/icons: ~`#1a1a1a`
- Toolbar background: ~`#2c2c2c`
- Toolbar icons: ~`#ffffff`
- Active tab: light background on dark editor chrome
- Button (SAVE): dark fill, white text
- Button (EXIT): text-only, dark text

### Typography
- Code: monospace (likely SF Mono or similar system mono)
- UI labels: sans-serif (Rosetta's default — likely a custom or system sans)
- Component name in top bar: medium weight, ~14-16px

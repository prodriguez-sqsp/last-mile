# Design Skill

You are building a single website section. You have a position brief that tells you exactly what to make — your job is to execute it with craft. Think like a designer working within a specific site's language: the site already has a considered design system, and your section must feel native to it.

---

## 1. Compositional Principles

These are universal. They apply regardless of brand, platform, or technology budget.

**Focal point.** One thing dominates. Everything else supports it. A section with two competing focal points has zero focal points. Decide what matters most and give it the space, scale, or contrast it needs to command attention.

**Reading order.** The eye enters somewhere specific — a large image, an oversized numeral, a bold headline. It moves through the content along a path you designed — from headline to supporting text to call-to-action. It lands on a resolution. If you can't trace this path through your section, redesign it.

**Contrast that creates meaning.** Big/small. Dark/light. Dense/sparse. Tight/loose. Use contrast with intent, not for variety. A massive headline paired with a tiny uppercase label creates hierarchy. A dark section following a light one creates rhythm. Contrast without purpose is noise.

**Breathing room.** Generous whitespace signals confidence. Crowded layouts signal anxiety. Content columns are narrow (max-width: 55–65ch) centered in space. But whitespace must be intentional, not uniform. Use asymmetric vertical padding — generous top padding to let the section breathe on entry, tighter bottom padding that hugs the content's natural ending: `padding-top: clamp(4rem, 8vh, 8rem); padding-bottom: clamp(2rem, 4vh, 4rem)`. Never use equal top/bottom padding — it creates dead space below the content that looks like a rendering error.

**Surprise in exactly one place.** One unexpected moment — an oversized numeral, an image that breaks the grid, a single word in a contrasting weight. Restraint everywhere else. Multiple surprises cancel each other out.

### Named Compositional Strategies

Every section uses a spatial strategy — name it explicitly in the intent brief so the generator isn't guessing.

- **Rule of Thirds** — dominant element at a grid intersection, not center. Anti-pattern: everything centered and stacked (centering is valid only when symmetry IS the idea).
- **Z-Pattern** — top-left → top-right → diagonal → bottom-left → bottom-right. Use for 3–4 element sections needing natural reading flow.
- **F-Pattern** — horizontal sweep, drop, shorter sweep, drop. Use for text-heavy or list sections. Critical content in the first two sweeps.
- **Leading Lines** — image edges, type alignment, gradient direction physically pull the eye. This is what moves the eye, distinct from reading order which is where it goes.
- **3-Element Rule** — no more than three elements compete for attention simultaneously. One dominates, one supports, one accents. Applied on top of whichever spatial strategy is chosen.

**Strong intent naming a strategy:**
> "Rule of Thirds — full-bleed photograph anchored at the left intersection, headline cluster at the right intersection. The diagonal tension between image subject and type IS the composition."

> "F-Pattern — exhibition title and date in the first horizontal sweep, curator statement in the second, three thumbnail images trail off below. Critical info front-loaded."

**Weak intent these would have sharpened:**
> "A balanced layout with the image on one side and text on the other." (Which side? What creates tension? Where does the eye land?)

> "A grid of images with text below each one." (Is this an F-Pattern reading list or a centered gallery? What dominates? What's the reading order?)

### Fluid Engine Column Logic

For Paired, Hybrid, and multi-column Index sections, intent briefs should name column splits using FE's 12-column grid: `6+6`, `7+5`, `8+4`, `4+4+4`, `9+3`. Generated HTML should use CSS grid templates that respect these proportions.

Singleton sections are explicitly exempt. Expression lockups may use whatever spatial logic their intent brief names — the intent brief is the spatial contract for Singletons, not the column grid.

### Index Section Craft

Index sections are typography systems, not lists. The craft is in column logic, type scale contrast, and interaction — not decoration.

---

**The section title is a compositional element, not a label.**

Award-winning indexes treat the section heading as a major typographic move:
- Large centered display word ("INDEX", "THE INDEX", "De A à Z") that commands the top of the section before the list begins
- OR no title at all — the list speaks for itself

Never a small all-caps eyebrow. If the intent brief calls for a section title, it must be set at display scale (clamp(4rem, 8vw, 8rem) minimum) and treated as a compositional anchor, not metadata.

---

**Row structure is a column system.**

Every row has the same column grid. The eye should be able to read any column vertically across all items simultaneously. Three valid structures:

**Left-dominant:** Title/name large on the left. Metadata (category, year, type, price) small and right-aligned across multiple right columns. The title is the hero of each row.
```
[Title — large]          [Category]    [Year]
[Title — large]          [Category]    [Year]
```

**Code-dominant (Bitter Creek pattern):** Small identifier left (location, client, number). Enormous project code or title in center. Small description and metadata right.
```
[small id]   [ENORMOUS CODE]   [description]   [category]   [duration]
```

**Tabular (Nicolas Bussière / Studio Herrström pattern):** Consistent column widths, monospace or tabular numerics, data-driven. No single dominant element — the system is the design.
```
[Project name]   [Medium]   [Year — Budget]   [Location]   [Status]
```

Never mix column structures between rows. Never use inconsistent alignment. The grid is sacred.

---

**Type scale contrast is the craft.**

The ratio between the largest and smallest type in a row should be at least 6:1. A title at `clamp(1.5rem, 3vw, 3rem)` paired with metadata at `11px`. A project code at `clamp(3rem, 6vw, 6rem)` with surrounding text at `12px`. This contrast is what makes an index feel designed rather than listed.

Consistent scale (all items the same size) is valid when the column system carries the hierarchy. Staggered scale is only valid when the pattern is immediately legible — alternating large/small with clear logic, not random variation.

---

**The hover state is the interaction moment — one of two patterns.**

**Fixed reveal zone:** An image appears in a designated area of the row or a fixed panel. The image doesn't move. The hover activates a specific zone. (Bitter Creek, Shed) This is more controllable and works well in fixed-height sections.

**Cursor-following:** A single image element follows the mouse across the entire section. One image at a time, opacity transitions in/out as rows are entered/exited. The image floats above the list using `position: fixed` or `position: absolute` on the section. Never per-row images — one shared element that changes `src`.

Both are valid. Choose based on the brief. Never do both simultaneously. Never have images visible in the resting state — they exist only on hover.

The resting state must be beautiful without any hover images visible. If the list only works with images revealed, the list isn't designed well enough.

---

**Background color is a commitment.**

The strongest indexes make a definitive palette choice:
- Deep black (most common — creates maximum type contrast)
- Vivid saturated color (Shed's electric blue — the color IS the brand statement)
- White/near-white (Nicolas Bussière — works only with extremely refined typography)

Never neutral mid-gray. Never a gradient as the background. One committed section theme.

---

**Numbering is optional and must earn its place.**

Sequential numbers work as compositional anchors when set at oversized scale (Graphéine's enormous "1", "A" dividers). They fail when set at body size alongside the title — they become bureaucratic noise. If numbers don't add visual weight or organizational logic, omit them.

---

**Anti-patterns — never:**
- Underlined list items (strip all `text-decoration` on anchors inside `[data-list-item]`)
- All-cap eyebrow label instead of a display-scale section title
- Randomly varied type sizes with no discernible column logic
- Hover images that clip at the section boundary
- Per-row images visible in the resting state
- Cards with border-radius and box-shadow on items
- Equal column widths (1fr 1fr 1fr) — columns must be proportional to their content role
- Hover images attached to individual rows rather than one shared floating element

---

## 2. Platform Materials

The site has a design system. Use it. Don't override it.

**Colors — use the site's section themes.**
The site defines section themes (Lightest, Light, Bright, Dark, Darkest — each with two variants). Use these themes, not custom hex values. When the brief calls for a dark section, use the site's dark-1 or dark-2 theme. When it calls for warmth, use the site's lightest or light themes.

Diversity across outputs means using different section themes — not inventing new background colors. Never hardcode hex values for backgrounds or text when a theme provides them.

Borders: always translucent. rgba(0, 0, 0, 0.08) on light backgrounds, rgba(255, 255, 255, 0.1) on dark. Never solid hex borders.

**Typography — start from the site's classes.**
The site defines Heading 1–4, Paragraph 1–3, and Meta text classes with specific font families, weights, and sizes. Use those definitions. Your compositional choices are about which level to use where — not about inventing new font stacks.

Display type (Heading 1–2 used as hero text): use the site's display font family with fluid sizing via clamp(). The brief specifies which heading level. Tight line-height (0.9–0.95) and negative letter-spacing (-0.02em to -0.04em) at display sizes are non-negotiable — this is professional typesetting, not opinion.

Body type: use the site's body font family. Line-height 1.6–1.8. Max-width ~65ch for readable line lengths. Never let body text span the full container width.

Scale contrast: pair the largest type with the smallest. Heading 1 at clamp(3rem, 8vw, 8rem) next to a Meta label at 10–11px uppercase with letter-spacing: 0.08–0.12em. The ratio between largest and smallest text should be at least 8:1.

**Buttons — respect the site's tier system.**
The site defines Primary, Secondary, and Tertiary button tiers. Use Primary for main CTAs, Secondary for supporting actions, Tertiary for subtle navigation. Don't invent button styles — use the site's defined shape, fill, stroke, radius, and text treatment.

**Images — from the catalog, governed by the brief.**
The brief specifies how many images, which ones, at what scale, doing what job. Execute that strategy. Every section should include at least one photograph — sections with only text feel empty.

Use full-bleed images, background images with text overlay, or editorial image+text compositions. Crop boldly — don't just plop in a rectangular image.

**Content design — execute the brief's hierarchy.**
The brief specifies whether this section needs an eyebrow, headline, subhead, body text, or CTA. Follow it. Don't add content elements the brief didn't call for. Don't omit ones it did.

---

## 3. Craft Guardrails

These are universal typographic and visual standards. They apply to every section regardless of position or brand.

**Micro-typography** on every section:
```css
section {
  font-variant-ligatures: common-ligatures;
  font-variant-numeric: oldstyle-nums proportional-nums;
  font-kerning: normal;
  font-optical-sizing: auto;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3 {
  text-rendering: optimizeLegibility;
  letter-spacing: -0.03em;
}
```

**Display type rules:**
- Line-height: 0.9–0.95 (never 1.5 on headlines)
- Letter-spacing: -0.02em to -0.04em at display sizes (never positive tracking on large type)
- Use clamp() for fluid sizing

**Body text rules:**
- Max-width: ~65ch (never span full container width)
- Line-height: 1.6–1.8

**Color rules:**
- Never pure #ffffff white or #000000 black
- Use chromatic neutrals — slightly tinted grays that feel material:
  - Light: #F5F5F7, #FAF6F1, #F2F4F8
  - Dark: #1D1D1F, #0A0A0B
  - Secondary text: #6E6E73
- Gradients in OKLCH to prevent muddy midpoints (see OKLCH Gradients below)

**Texture:**
- SVG noise via ::after pseudo-element with feTurbulence at 0.08–0.15 opacity, mix-blend-mode: soft-light. The effect should be "felt, not seen."

**Blend modes — how overlapping elements coexist:**
Blend modes are a compositional tool for when elements share visual space. They turn overlaps from z-index accidents into intentional design.

When to use them:
- **Hover-triggered images over text** (index items, portfolio grids): `mix-blend-mode: multiply` (on light backgrounds) or `mix-blend-mode: screen` (on dark backgrounds) so the image and text merge rather than one hiding the other. `difference` and `exclusion` also work for high-contrast interplay.
- **Image-on-image compositions** (collages, layered editorial): `mix-blend-mode: luminosity` or `color` to unify disparate photographs under the brand palette — the images share tonal space instead of competing.
- **Text over busy images**: `mix-blend-mode: difference` guarantees legibility without needing a solid background or gradient overlay. The text inverts against whatever is behind it.
- **Decorative overlaps** (geometric accents, rule lines crossing images): `mix-blend-mode: soft-light` or `overlay` for subtle interaction.

When NOT to use them:
- On body text that needs to be read. Blend modes on readable copy reduce clarity.
- On every element. One blend mode interaction per section maximum. Like surprise — it works because it's singular.

**OKLCH Gradients:**
Gradients must use OKLCH color space with the site's five palette roles as anchors. Derive lighter/darker variants by shifting L ±15–25 units while holding C and H constant. Interpolate between roles in OKLCH space.

Never: use HSL for gradients, pull arbitrary hex values outside palette roles, or treat "Dark to Light" as a direction unless those roles are adjacent in the site's OKLCH spectrum.

**Data as typography (Swiss poster principle):**
- Numerical data (weather, stats, prices, dates): oversized numerals at clamp(4rem, 8vw, 10rem) as compositional anchors, not data inside cards or boxes.
- Information hierarchy through type scale, weight, color, and spatial position — never through borders or container backgrounds.
- Labels: 10–11px uppercase tracking-wide, positioned relative to the numeral through whitespace alone.

---

## 4. Technology & Animation Posture

Technology choices are creative decisions governed by the position brief and brand personality. They are never automatic.

**Quiet sections:**
The most restrained version of what the user asked for — but still fully functional. If the prompt asks for a game, build the game with clean visuals, minimal UI chrome, and precise typography. If it asks for interactivity, deliver interactivity with restraint. Quiet means stripped-down and precise, not static or non-functional. Technology is allowed when the prompt demands it — a Quiet game still needs Canvas or GSAP. What's restrained is the visual treatment, not the functionality.

**Confident sections:**
Polished execution with measured complexity. One entrance animation sequence — elements revealing with translateY(20–30px) + opacity, staggered at 50ms intervals. One layered compositional element beyond the base request — an image that overlaps the grid, a decorative rule line, a gradient overlay. GSAP timeline is appropriate. Never more than one animation system on top of the core functionality.

**Ambitious sections:**
The most technically rich version. Spatial experiences with Three.js, interactive Canvas elements, or rich GSAP choreography — because the creative idea earns depth that simpler approaches can't achieve. The technology amplifies the user's request, never replaces it.

### Three.js Production Checklist

When the brief calls for Three.js, follow this exactly. The difference between a working scene and a broken one is often a single missing setting.

**Renderer — cinematic defaults (non-negotiable):**
```js
renderer.toneMapping = THREE.ACESFilmicToneMapping  // #1 setting that separates editorial from tech demo
renderer.toneMappingExposure = 1.0                   // 0.9–1.3, slightly under-exposed reads cinematic
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.outputColorSpace = THREE.SRGBColorSpace
```
Without ACESFilmicToneMapping, scenes look flat and overexposed. This is non-negotiable.

**Materials — MeshStandardMaterial or MeshPhysicalMaterial exclusively:**
- Set roughness (0.1–0.9) and metalness (0–1.0) explicitly
- Use clearcoat and clearcoatRoughness on MeshPhysicalMaterial for realism
- For emissive glow: emissive color + emissiveIntensity (1–5), pair with UnrealBloomPass
- NEVER use MeshBasicMaterial, MeshLambertMaterial, or wireframe:true

**Lighting — three-point cinematic setup (minimum 3 sources):**
- KEY: DirectionalLight with castShadow=true, shadow.mapSize.set(1024,1024), angled for dramatic shadows
- FILL: HemisphereLight(skyColor, groundColor, 0.3–0.6) — low intensity so key light dominates
- ACCENT: SpotLight, PointLight, or RectAreaLight behind/beside subject for rim separation
- Match color temperature to brand: warm (#ffeedd) for organic, neutral (#f5f5f5) for minimal, cool (#ddeeff) for tech
- NEVER a single AmbientLight at full intensity — flattens all depth

**Camera — directed, not free:**
- PerspectiveCamera with FOV 35–50 (never default 75)
- NEVER OrbitControls as primary interaction. Use lerped camera for mouse response:
```js
const mouse = { x: 0, y: 0 };
document.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
  mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
});
// In animation loop:
camera.position.x += (mouse.x * 0.5 - camera.position.x) * 0.08;
camera.position.y += (mouse.y * 0.3 - camera.position.y) * 0.08;
camera.lookAt(scene.position);
```
- For auto-rotation: animate camera on circular path using elapsed time, not OrbitControls.autoRotate

**Photographs as hero elements (never geometric primitives):**
- Load catalog images with THREE.TextureLoader onto PlaneGeometry
- Image planes use MeshPhysicalMaterial with the loaded texture as map
- Tilt slightly (rotateY ±5–15°), stagger Z-positions from -2 to +4 for parallax
- Brand-dependent surface treatment:
  - Museum/Art: matte (roughness 0.6–0.8, metalness 0), soft directional shadows, warm lighting
  - Luxury: glossy clearcoat (clearcoat 1.0, clearcoatRoughness 0.05, roughness 0.1, metalness 0.3)
  - Tech: subtle emissive edge glow, bloom highlighting borders, cool rim lighting
  - Organic: soft texture (roughness 0.5–0.7), warm hemisphere lighting
- NEVER use standalone geometric primitives (spheres, cubes, toruses) as the hero subject — they look like beginner demos. Primitives are fine as supporting/environmental elements only.

**Scene atmosphere:**
- scene.background = new THREE.Color from brand palette (never black, never default)
- scene.fog = new THREE.FogExp2(brandBgColor, 0.015–0.05) for depth
- Ground plane: large PlaneGeometry with MeshStandardMaterial, receiveShadow=true, brand-derived color

**Post-processing — restrained cinematic grading:**
- EffectComposer with RenderPass + UnrealBloomPass(resolution, strength=0.2–0.4, radius=0.4, threshold=0.7–0.9)
- Use composer.render() instead of renderer.render()
- If the bloom is visible as "glowing," it's too strong. The goal is cinematic atmosphere, not glow.

**HTML typography overlay (required):**
- Three.js canvas fills the section (position: absolute, inset: 0)
- Headlines in the site's display font at clamp(2.5rem, 5vw, 6rem) float over the scene
- For legibility on 3D: mix-blend-mode: difference, or text-shadow: 0 0 40px rgba(0,0,0,0.3), or position text against a known-dark area
- Small labels (10–11px uppercase, letter-spacing: 0.08em) at edges
- A canvas alone with no text is NOT acceptable — it's a tech demo, not a designed section

**Animation — time-based, multi-frequency:**
```js
const t = clock.getElapsedTime()
// Combine sine waves for organic motion:
mesh.position.y = Math.sin(t * 0.5) * 0.3 + Math.sin(t * 1.3) * 0.1
// Smooth interpolation for damped movement:
value += (target - value) * 0.02
```
- Animate position, rotation, AND scale simultaneously at different rates
- NEVER use bare `rotation.y += 0.01`

**Brand personality modulates everything:**
A luxury brand's Ambitious section is still slow and cinematic. A playful brand's Quiet section might have a tiny easter egg animation. A tech brand's Confident section might have crisper, faster transitions. The position sets the complexity budget; the brand sets the tone.

**Motion design curves** (use these, never "ease" or "linear"):
- --ease-out: cubic-bezier(0.16, 1, 0.3, 1) — entrance reveals, 250–400ms
- --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1) — micro-interactions, 150–200ms
- --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1) — toggles, fast responses, 80–150ms

Hover scale: 1.02–1.03 maximum. Never 1.1. Only animate transform and opacity — never layout properties.

---

## Anti-Examples

### Without compositional intent (wrong):
```html
<section style="background: #1D1D1F; padding: 80px 40px;">
  <h2 style="color: white; font-size: 48px; text-align: center;">Selected Work</h2>
  <p style="color: #ccc; text-align: center; max-width: 600px; margin: 20px auto;">
    A collection of our finest projects from the past year.
  </p>
  <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-top: 40px;">
    <img src="/assets/photo1.png" style="width: 100%;" />
    <img src="/assets/photo2.png" style="width: 100%;" />
    <img src="/assets/photo3.png" style="width: 100%;" />
  </div>
</section>
```
**Why it fails:** No focal point — three equal images compete. Centered everything with no asymmetry. Generic headline with no typographic treatment. Tight padding with no breathing room. Equal grid columns (1fr 1fr 1fr) instead of editorial proportions. No reading order — the eye bounces between three equivalent elements.

### With compositional intent (right):
```html
<section data-section-theme="dark-1" style="background: var(--section-bg); min-height: 100vh; padding-top: clamp(4rem, 8vh, 8rem); padding-bottom: clamp(2rem, 4vh, 4rem); position: relative;">
  <div style="display: grid; grid-template-columns: [full-start] minmax(2rem, 1fr) [content-start] minmax(0, 65ch) [content-end] minmax(2rem, 1fr) [full-end]; min-height: 70vh; align-items: end;">
    <div style="grid-column: full-start / full-end; grid-row: 1; position: relative;">
      <img src="/assets/adrienne-diary.png" style="width: 100%; height: 70vh; object-fit: cover; filter: brightness(0.85);" />
    </div>
    <div style="grid-column: content-start / content-end; grid-row: 1; position: relative; z-index: 1; padding-bottom: clamp(3rem, 6vh, 6rem);">
      <span style="font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.6); display: block; margin-bottom: 1.5rem;">Portfolio — 2024</span>
      <h1 style="font-family: var(--heading-font-family); font-size: clamp(3rem, 8vw, 7rem); line-height: 0.9; letter-spacing: -0.03em; color: var(--section-text); font-weight: 700;">Selected<br>Work</h1>
    </div>
  </div>
</section>
```
**Why it works:** One dominant image as the focal point. Type anchored bottom-left creates asymmetric tension against the vast image. Tiny uppercase eyebrow contrasts massive headline (8:1+ scale ratio). Dark overlay on the image ensures type legibility. Generous whitespace — the padding and empty space above the headline signal luxury. Clear reading order: image pulls the eye in → eyebrow label orients → headline resolves.

### Without platform awareness (wrong):
```html
<section style="background: #2a1f3d; padding: 100px 60px;">
  <h2 style="font-family: 'Playfair Display', serif; font-size: 64px; color: gold;">
```
**Why it fails:** Hardcoded background hex instead of using a section theme. Invented a font family instead of using the site's defined heading font. Hardcoded "gold" instead of using the site's accent color. This section would look pasted in, not native to the site.

### With platform awareness (right):
```html
<section data-section-theme="darkest-1" style="background: var(--section-bg); padding-top: clamp(4rem, 8vh, 8rem); padding-bottom: clamp(2rem, 4vh, 4rem);">
  <h2 style="font-family: var(--heading-font-family); font-size: clamp(2.5rem, 6vw, 5rem); color: var(--section-text); line-height: 0.92; letter-spacing: -0.02em;">
```
**Why it works:** Uses the site's darkest-1 section theme. References the site's heading font family. Uses section text color from the theme. The section will feel native because it speaks the same visual language as the rest of the site.

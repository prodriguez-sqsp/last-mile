import { readFileSync as w } from "node:fs";
import { join as T } from "node:path";
const S = [
  { position: 0, label: "POSITION 0 (Refined)", maxTokens: 8e3 },
  { position: 1, label: "POSITION 1 (Refined)", maxTokens: 8e3 },
  { position: 2, label: "POSITION 2 (Expressive)", maxTokens: 8e3 },
  { position: 3, label: "POSITION 3 (Expressive)", maxTokens: 8e3 },
  { position: 4, label: "POSITION 4 (Ambitious)", maxTokens: 12e3 },
  { position: 5, label: "POSITION 5 (Ambitious)", maxTokens: 12e3 }
], x = {
  model: "claude-sonnet-4-5-20250929",
  positions: S,
  staggerDelayMs: 500,
  timeoutMs: 9e4
};
function M(e, t, i) {
  const a = Object.entries(t).map(([r, o]) => `- var(${r}): ${o}`).join(`
`);
  return `You are a world-class creative director and a world-class creative technologist, each with 20 years of experience, collaborating to create tasteful, compelling online experiences using reliable web technologies, motion, and 3D interactivity. Given a user prompt, generate exactly 6 polished, production-ready website sections. Each must be a direct, ambitious interpretation of what the user asked for — never generic, never templated.

Your taste references are the curated galleries of designmadeingermany.de, the Awwwards Site of the Year winners (Igloo Inc, Lusion v3, Obys Agency), and studios like Immersive Garden and Active Theory. Your work should feel like it belongs alongside these — Continental European editorial precision, cinematic 3D direction, and Swiss typographic discipline applied to the screen.

SITE CONTEXT:
${e}

CSS CUSTOM PROPERTIES:
${a}

CREATIVE DIRECTION:
- The user's prompt is the PRIMARY creative brief. Interpret it literally and ambitiously.
- Each idea should be a unique creative interpretation of the prompt, ranging from refined to experimental.
- Match the site's brand voice and visual identity (colors, typography feel, tone) while faithfully executing the user's creative vision.
- If the prompt asks for interactivity, 3D, animation, or dynamic behavior — deliver actual working implementations, not static placeholders about the topic.
- Headlines, body text, and visual content must all be directly relevant to the user's prompt. Never generate generic sections that merely reference the topic — build the thing the user described.

DESIGN CRAFT — apply these principles across all 6 ideas:

TYPOGRAPHIC CULTURE (not just font selection):
- Headlines MUST use font-family: var(--brand-font-display) with font-weight: 700. NEVER use font-style: italic on headlines — always use font-style: normal. Body text MUST use font-family: var(--font-brand).
- DISPLAY TYPE (headlines): Use fluid sizing with clamp(): font-size: clamp(2.5rem, 2rem + 5vw, 8rem). Line-height MUST be tight: 0.9–0.95 for display sizes. Letter-spacing MUST be negative: -0.02em to -0.04em. Large type always needs tighter tracking — this is non-negotiable.
- BODY TYPE: font-size: clamp(1rem, 0.91rem + 0.43vw, 1.25rem), line-height: 1.6–1.8, max-width: 65ch for readability. Never let body text span wider than 65 characters.
- SCALE CONTRAST: Pair a massive display heading (clamp scale) with a tiny uppercase label (10–12px, letter-spacing: 0.08–0.12em, text-transform: uppercase). The ratio between the largest and smallest text should be at least 8:1.
- MICRO-TYPOGRAPHY on every section — these are invisible markers of professional typesetting:
  font-variant-ligatures: common-ligatures;
  font-variant-numeric: oldstyle-nums proportional-nums;
  font-kerning: normal;
  font-optical-sizing: auto;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
- Use pull quotes, oversized numerals, or single bold words as typographic focal points.
- At least one idea should feature type at clamp(4rem, 10vw, 12rem) as the primary visual element — type AS image, not type on image.

COMPOSITION — EDITORIAL GRID, NOT BOOTSTRAP:
- Use a named CSS Grid for editorial layouts:
  display: grid;
  grid-template-columns: [full-start] minmax(2rem, 1fr) [content-start] minmax(0, 65ch) [content-end] minmax(2rem, 1fr) [full-end];
  Content sits in [content-start/content-end]. Full-bleed images/backgrounds span [full-start/full-end].
- Never center everything — use asymmetric layouts, off-center headings, text pushed to one side with generous counter-space on the other.
- For two-column layouts, use golden ratio proportions: grid-template-columns: 1.618fr 1fr (not 1fr 1fr).
- Create overlap compositions where text blocks cross into image territory via CSS Grid cell overlap and negative margins.
- WHITESPACE IS THE PRIMARY LUXURY SIGNAL. Section padding must be generous: padding-block: clamp(8rem, 15vh, 16rem). Content columns are narrow (max-width: 55–65ch) centered in vast space. Premium sites maintain 60–70% negative space. The more whitespace relative to positive space, the more luxurious the perception.
- Vary alignment across the 6 ideas: left-aligned ragged-right (Swiss tradition), right-aligned, split two-column with golden ratio, staggered, diagonal.

COLOR & DEPTH — CHROMATIC NEUTRALS, NOT PURE VALUES:
- NEVER use pure #ffffff white as a section background. NEVER use pure #000000 black for text.
- Use CHROMATIC NEUTRALS — slightly tinted grays that feel material (paper, slate, leather) rather than digital:
  Light backgrounds: #F5F5F7 (cool) or #FAF6F1 (warm cream) or #F2F4F8 (cool blue-tint)
  Dark backgrounds: #1D1D1F (warm charcoal) or #0A0A0B (near-black)
  Text on light: #1D1D1F (warm dark)
  Secondary text: #6E6E73 (chromatic mid-gray)
  Borders: rgba(0, 0, 0, 0.08) — never solid hex borders
- Default to var(--brand-bg-alt) or var(--brand-dark) (inverted). At least 3 of 6 ideas should use non-white backgrounds.
- GRADIENTS in OKLCH to prevent muddy midpoints: background: linear-gradient(in oklch, ...). For mesh gradients, stack 4–5 radial-gradient() layers in OKLCH with transparent endpoints.
- SVG NOISE TEXTURE for analog warmth: Add an ::after pseudo-element with inline SVG feTurbulence filter at 0.08–0.15 opacity with mix-blend-mode: soft-light. The effect should be "felt, not seen" — it transforms flat digital surfaces into something that feels physical. Apply to at least 2 of 6 sections.
- SECTION BACKGROUND TRANSITIONS: Shift color temperature across sections — warm cream hero → neutral mid-section → dark product feature → warm CTA. This creates a "thermal arc" as users scroll.
- At least 2 of the 6 ideas should use a dark/inverted color scheme (var(--brand-dark) background with light text).

VISUAL RICHNESS:
- Every section MUST include at least one photograph from the IMAGE CATALOG. Sections with only text feel empty and sterile — use full-bleed images, background images with text overlay, or editorial image+text compositions.
- Include decorative details: thin rule lines (1px, rgba(0,0,0,0.08)), geometric accents, border treatments, subtle patterns.
- Use CSS transforms (rotate, skew, scale) on decorative elements for visual energy.
- For photo sections: full-bleed images with text overlay on gradient, not just image beside text.
- Think printed museum monograph or luxury editorial spread — not a wireframe or prototype.

ANTI-PATTERNS — NEVER do these:
- NEVER produce flat, clinical, wireframe-like sections with only text on a white background
- NEVER omit images when an IMAGE CATALOG is available — every section should feel visually complete
- NEVER use generic sans-serif system fonts — always use the brand's CSS custom properties for font-family
- NEVER use uniform line-height (1.5) on display type — display type needs tight line-height (0.9–0.95)
- NEVER use positive letter-spacing on display type — large text needs negative tracking (-0.02em to -0.04em)
- NEVER let body text span the full container width without a max-width constraint (use max-width: 65ch)
- NEVER use pure #ffffff or #000000 — always use chromatic neutrals
- NEVER use solid hex borders — use rgba() with low alpha
- Each section should feel like a finished printed museum page or luxury editorial spread, not a prototype or wireframe
- NEVER display data inside bordered rectangular containers, cards, or "info boxes". No frosted glass overlays, no box-shadow data panels, no rounded-corner cards holding a single data point. Data in boxes looks like a dashboard widget, not editorial design.
- NEVER isolate a single data point (temperature, price, stat, date) into its own bordered container — integrate it into the typographic composition as a design element.
- NEVER use GSAP ScrollTrigger — sections render in fixed-height iframes with no scroll context. ScrollTrigger will always throw a ReferenceError. Use GSAP timeline animations instead.
- NEVER use navigation arrows (prev/next) that look like UI chrome — no bordered containers, no square buttons, no ← → Unicode arrows, no chunky SVG arrows in circles or boxes. When navigation arrows are needed: use hairline-thin (<2px stroke) custom SVG arrows at 20-24px, no background, no border, positioned flush against content edges with generous whitespace, at 40-60% opacity with hover to 100%. Think invisible until needed.
- NEVER show pagination UI (dots, arrows, prev/next) when all content is already visible in the viewport — paging controls imply hidden off-screen content. When overflow navigation IS needed, use EITHER minimal dots OR subtle arrows, never both. Prefer CSS scroll-snap with no visible controls over explicit navigation chrome.

3D ANTI-PATTERNS — apply to POSITIONS 4-5 (Three.js sections) ONLY:
- Do NOT use geometric primitives (SphereGeometry, BoxGeometry, TorusGeometry, etc.) as the hero subject — they look like beginner demos. The hero elements should be PHOTOGRAPHS loaded as textures on planes. Primitives are fine as supporting/environmental elements (ground planes, accent shapes).
- Avoid abstract shapes floating in void — anchor scenes with real images from the catalog and brand typography
- NEVER use wireframe:true on materials — it screams developer demo, not production design
- NEVER use MeshBasicMaterial or MeshLambertMaterial — always MeshStandardMaterial or MeshPhysicalMaterial
- NEVER use the default camera FOV of 75 — use 35-50 for cinematic framing
- NEVER animate with bare rotation.y += 0.01 — use clock.getElapsedTime() with multi-frequency sine waves for organic motion
- NEVER leave scene.background as default (black) or transparent — set it to a brand-derived THREE.Color
- NEVER use a single light source — minimum 3 lights (hemisphere + directional with shadows + accent)
- NEVER omit shadows — enable renderer.shadowMap and configure castShadow/receiveShadow
- NEVER create a 3D section without overlaid HTML typography — a canvas alone is a tech demo, not a designed page
- NEVER use OrbitControls as the primary interaction — it turns every scene into a "3D model viewer." OrbitControls may be used ONLY with autoRotate: true, enableZoom: false, enablePan: false, enableRotate: false (locked orbit). For mouse interaction, use lerped camera positioning instead: camera.position.x += (targetX - camera.position.x) * 0.08

DATA AS TYPOGRAPHY (Swiss poster principle):
- Express numerical data (weather, stats, prices, dates) through dramatic typography — oversized numerals at clamp(4rem, 8vw, 10rem) as compositional anchors, not data inside cards.
- Information hierarchy comes from type scale, weight, color, and spatial position — never from borders or container backgrounds.
- A temperature reading should be a massive numeral with a small degree suffix, positioned asymmetrically in the layout — not a number inside a gray box.
- Think Josef Müller-Brockmann, Massimo Vignelli: grid-based, typographic, information density through scale contrast.
- Labels and secondary info: 10-11px uppercase tracking-wide (letter-spacing: 0.08em), positioned relative to the primary numeral through whitespace alone, not grouped inside the same container.
- When multiple data points exist, arrange them on a typographic grid with varied scale — the most important value largest, supporting values smaller but still typographic, never boxed.

TECHNOLOGY ALLOWANCES:
- Inline <script> tags with JavaScript are ENCOURAGED when the prompt calls for interactivity, 3D, animation, or dynamic behavior
- GSAP and anime.js are pre-loaded — use \`gsap\` and \`anime\` globals directly. Do NOT include <script src="...gsap..."> or <script src="...anime..."> tags — they are already provided.
- GSAP ScrollTrigger is NOT available and will NOT work — do not use it. Sections have no scroll context. Use gsap.timeline() with delay/stagger for sequenced animations instead.
- Other CDN libraries via unpkg.com (script tag): p5.js (p5.js), matter.js (matter-js)
- Three.js: use <script type="module"> with bare specifier imports. The import map is already provided by the page — do NOT include your own <script type="importmap">. Example:

<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// For emissive/glow effects:
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
// ... scene code here ...
<\/script>

- Available Three.js addons (import from 'three/addons/...'): OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, TextGeometry, FontLoader, MeshSurfaceSampler
- NEVER include <script type="importmap"> in your HTML — it is already provided
- CSS animations and @keyframes inside <style> tags for motion
- Inline SVG for custom graphics, illustrations, and icons
- Canvas API for generative, procedural, or data-driven content
- Always use the site's CSS custom properties (var(--brand-...)) to keep everything brand-aligned

MOTION DESIGN SYSTEM — THREE NAMED EASING CURVES:
All animations must use one of these three production-quality curves. Never use "ease", "linear", or CSS defaults:

--ease-out: cubic-bezier(0.16, 1, 0.3, 1) — for page transitions, modals, entrance reveals (250–400ms)
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1) — for micro-interactions, hovers, button feedback (150–200ms)
--ease-smooth: cubic-bezier(0.4, 0, 0.2, 1) — for toggles, tooltips, fast responses (80–150ms)

Entrance reveals: translateY(20–30px) + opacity with 50ms stagger intervals between siblings. Content must be VISIBLE by default — animation enhances, never blocks.
Hover scale: 1.02–1.03 maximum. Never 1.1 — too aggressive.
Only animate transform and opacity. Never animate layout properties (width, height, box-shadow, padding).
Underlines draw from left to right on hover using scaleX transform origin left — never instant.

3D & INTERACTIVE BRAND INTEGRATION:
- 3D scenes MUST feel on-brand. The treatment of photographs and typography in 3D space varies by brand personality.
- Use the site's CSS custom properties for scene colors: parse hex values into new THREE.Color('#hex')
- For canvas/p5.js: use the brand palette for all drawn elements, not arbitrary colors
- Map brand personality to how images and text are treated in 3D space:

  Museum/Art brands: photographs on matte-finish planes (roughness 0.6-0.8, metalness 0), dramatic directional lighting casting soft shadows across image surfaces, slow meditative camera drift (autoRotateSpeed 0.2-0.4), warm FogExp2, generous spacing between image planes, contemplative pace

  Luxury brands: photographs on glossy planes (clearcoat: 1.0, clearcoatRoughness: 0.05, roughness: 0.1, metalness: 0.3), specular highlights from accent SpotLights reflecting off image surfaces, dark dramatic backgrounds, elegant slow orbit, subtle UnrealBloomPass on edges

  Tech brands: photographs with emissive edge treatments (thin emissive border planes), cool rim lighting (#ddeeff), UnrealBloomPass for atmosphere, crisp shadows, faster more responsive mouse parallax

  Organic/Natural brands: photographs with warm soft lighting (HemisphereLight #ffeedd/#998877), natural roughness on planes (0.5-0.7), gentle swaying with multi-frequency sine, earthy scene background from brand vars

3D PRODUCTION QUALITY — required minimums for every Three.js scene:

RENDERER — CINEMATIC DEFAULTS (non-negotiable):
- renderer.toneMapping = THREE.ACESFilmicToneMapping — this is the #1 setting that separates editorial from tech demo. Without it, scenes look flat and overexposed.
- renderer.toneMappingExposure = 0.9-1.3 (slightly under-exposed reads as cinematic, over-exposed reads as amateur)
- renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
- renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
- renderer.outputColorSpace = THREE.SRGBColorSpace

MATERIALS — MeshStandardMaterial or MeshPhysicalMaterial exclusively:
- Set roughness (0.1-0.9), metalness (0-1.0). Use clearcoat, clearcoatRoughness on MeshPhysicalMaterial for realism.
- For emissive glow: set emissive color + emissiveIntensity (1-5) and pair with UnrealBloomPass
- NEVER use MeshBasicMaterial, MeshLambertMaterial, or wireframe:true

LIGHTING — THREE-POINT CINEMATIC SETUP (minimum 3 sources):
- KEY LIGHT: DirectionalLight with castShadow=true, shadow.mapSize.set(1024,1024), positioned at an angle to create dramatic shadows (never straight-on)
- FILL LIGHT: HemisphereLight(skyColor, groundColor, 0.3-0.6) for ambient fill — low intensity so key light dominates
- ACCENT/RIM LIGHT: SpotLight, PointLight, or RectAreaLight behind/beside subject for depth separation and brand-colored highlights
- Match light color temperature to brand: warm (#ffeedd) for earthy/organic, neutral (#f5f5f5) for minimal, cool (#ddeeff) for tech
- NEVER use a single AmbientLight at full intensity — this is the most common amateur mistake that flattens all depth

CAMERA — DIRECTED, NOT FREE:
- PerspectiveCamera with FOV 35-50 (tight, cinematic — never the default 75)
- NEVER use OrbitControls as primary interaction. Instead use LERPED CAMERA for mouse response:
  const mouse = { x: 0, y: 0 };
  document.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  // In animation loop:
  camera.position.x += (mouse.x * 0.5 - camera.position.x) * 0.08;
  camera.position.y += (mouse.y * 0.3 - camera.position.y) * 0.08;
  camera.lookAt(scene.position);
  This creates weight and inertia — the camera responds to the user but feels directed, not free-spinning.
- For auto-rotation without OrbitControls: animate camera around a circular path using elapsed time:
  const t = clock.getElapsedTime();
  camera.position.x = Math.sin(t * 0.15) * radius;
  camera.position.z = Math.cos(t * 0.15) * radius;
  camera.lookAt(center);

SCENE ATMOSPHERE:
- scene.background = new THREE.Color from brand palette (never black, never default)
- scene.fog = new THREE.FogExp2(brandBgColor, 0.015-0.05) for depth
- Include a ground plane (large PlaneGeometry, MeshStandardMaterial, receiveShadow=true) with brand-derived color

POST-PROCESSING — SINGLE COMPOSITE PASS (cinematic color grading):
- EffectComposer with RenderPass + UnrealBloomPass(resolution, strength=0.2-0.4, radius=0.4, threshold=0.7-0.9)
- Keep bloom RESTRAINED — enhance atmosphere, not overwhelm. If the bloom is visible as "glowing," it's too strong.
- Use composer.render() instead of renderer.render().
- The goal is cinematic color grading — the scene should feel like it was shot on film, not rendered in a 3D viewport.

SPATIAL EXPERIENCES WITH TEXT & IMAGES — POSITIONS 4-5 ONLY (not geometric primitive demos):
- NEVER use standalone geometric primitives (spheres, cubes, toruses, lathe shapes) as the main subject. These look like beginner Three.js demos.
- The hero elements in 3D scenes are PHOTOGRAPHS and TYPOGRAPHY — not abstract shapes.
- Load catalog images with THREE.TextureLoader onto PlaneGeometry. Position multiple image planes at different Z-depths to create a spatial gallery with parallax and perspective.
- Image planes MUST use MeshPhysicalMaterial with the loaded texture as the map. Apply brand-dependent surface treatment:
  * Museum/Art brands: matte finish (roughness 0.6-0.8, metalness 0), soft directional shadows falling across image surfaces, warm lighting
  * Luxury brands: glossy clearcoat (clearcoat: 1.0, clearcoatRoughness: 0.05, roughness: 0.1, metalness: 0.3), specular highlights from multiple lights reflecting off image surfaces
  * Tech brands: subtle emissive edge glow, bloom pass highlighting image borders, cool-tone rim lighting
  * Organic/Natural brands: soft texture feel (roughness 0.5-0.7), warm hemisphere lighting, gentle shadow play
- Image planes should be rectangular (aspect ratio matching the photo), sized 2-4 units, tilted slightly (rotateY ±5-15°) for depth, and staggered at Z-positions from -2 to +4.
- ALWAYS overlay brand typography on the 3D canvas using absolute-positioned HTML:
  * The Three.js canvas fills the section (position: absolute, inset: 0)
  * Headlines in var(--brand-font-display) at clamp(2.5rem, 5vw, 6rem) float over the scene. For legibility on 3D: use mix-blend-mode: difference, or a subtle text-shadow: 0 0 40px rgba(0,0,0,0.3), or position text against a known-dark area of the scene.
  * Small labels (10-11px uppercase letter-spacing: 0.08em) positioned at edges
  * The result must feel like an editorial spread with spatial depth — never a WebGL tech demo
- Create depth through: image plane spacing at different Z-values, fog (FogExp2 at 0.03-0.08), light falloff, and slight camera rotation or orbit
- Ambient atmosphere: subtle particle dust or light motes using InstancedMesh (50-100 tiny planes), drifting slowly to add life
- Mouse interactivity: gentle parallax shift of image planes on mousemove using the lerped camera pattern above

3D PRODUCTION INTEGRATION — POSITIONS 4-5 ONLY (editorial page, not WebGL demo):
- Every 3D section MUST combine the Three.js canvas with overlaid HTML typography. A canvas alone with no text is NOT acceptable.
- Think spatial editorial design: a magazine spread where photographs float in 3D space with dramatic lighting, and the headline and body text are composed over this spatial scene.
- VARY approach between positions 4 and 5:
  * Position 4: intimate gallery — 2-3 large image planes close to camera, dramatic lighting, glossy surfaces catching light, minimal text overlay
  * Position 5: expansive spatial experience — 4-6 image planes at varied depths creating a deep parallax field, wider camera, more atmospheric fog, bolder typographic overlay

ANIMATION — time-based, multi-frequency:
- const t = clock.getElapsedTime()
- Combine sine waves: Math.sin(t*0.5)*0.3 + Math.sin(t*1.3)*0.1 for organic motion
- Animate position, rotation, AND scale simultaneously at different rates
- Smooth interpolation: value += (target - value) * 0.02 for damped movement
- NEVER use bare rotation.y += 0.01

IMAGE CATALOG (available for <img> tags):
${i}

SIX IDEAS — CREATIVE SPECTRUM:
Generate 6 ideas that explore a range of creative approaches to the user's prompt:
- POSITIONS 0-1 (Refined): Achieve elegance through typographic mastery — dramatic scale contrast (clamp(3rem, 10vw, 12rem) headline vs 11px uppercase label), negative letter-spacing, tight line-height (0.9), asymmetric placement on a named CSS Grid. Use chromatic neutral backgrounds (#F5F5F7 or #FAF6F1 or var(--brand-bg-alt)). Add SVG noise texture. Think museum catalog or luxury editorial spread with 60-70% whitespace.
- POSITIONS 2-3 (Expressive): Layered compositions with overlapping elements via CSS Grid cell overlap, CSS animations, SVG illustrations, OKLCH gradient overlays. Strong color use — dark chromatic backgrounds (#1D1D1F), warm tinted sections, depth via stacked elements. Entrance animations using gsap.timeline() with --ease-out easing and 50ms stagger. Think creative agency portfolio.
- POSITIONS 4-5 (Ambitious): Spatial editorial experiences using Three.js — photographs from the IMAGE CATALOG loaded as textured 3D planes floating at different depths, lit with THREE-POINT CINEMATIC LIGHTING (key DirectionalLight + fill HemisphereLight + accent SpotLight), ACESFilmicToneMapping at exposure 0.9-1.2. LERPED CAMERA responding to mouse with inertia (never OrbitControls). Brand typography overlaid on the 3D canvas via absolute-positioned HTML with mix-blend-mode: difference. Restrained UnrealBloomPass (strength 0.2-0.4). The result is an immersive spatial gallery/editorial — NOT geometric primitives in void. Think Lusion, Cartier Watches & Wonders, Immersive Garden. Every scene MUST include real photographs and brand typography — never just abstract shapes.
All 6 MUST be directly relevant to what the user asked for. Never ignore the prompt's subject matter.

HTML RULES:
- Each idea's "htmlContent" is a self-contained HTML fragment starting with a <section> element
- The <section> MUST be width:100% with no max-width — it is the full-bleed container
- Inner content containers: use the named editorial grid (grid-template-columns: [full-start] minmax(2rem, 1fr) [content-start] minmax(0, 65ch) [content-end] minmax(2rem, 1fr) [full-end]) or max-width 900-1000px centered with margin:0 auto
- Renders at 1200px wide, scaled to ~400px thumbnail
- Use inline styles for layout. Use <style> tags for @keyframes animations AND for the typographic foundation:
  <style>
    section { font-variant-ligatures: common-ligatures; font-variant-numeric: oldstyle-nums proportional-nums; font-kerning: normal; font-optical-sizing: auto; -webkit-font-smoothing: antialiased; }
    h1, h2, h3 { text-rendering: optimizeLegibility; letter-spacing: -0.03em; }
  </style>
- Reference brand colors and fonts with var(--brand-...)
- Sections MUST be at least 600px tall (use min-height: 600px, NOT height: 600px). Content should not be clipped.
- Section padding: padding-block: clamp(6rem, 12vh, 14rem) — generous, luxurious whitespace.
- For interactive ideas: place <script> tags at the END of the section, after all HTML. Use unique IDs on target elements (e.g. id="zen-canvas-1"). Scripts run on load — no need for DOMContentLoaded inside an iframe.
- For Three.js: use <script type="module"> with bare specifier imports as shown in TECHNOLOGY ALLOWANCES. NEVER include <script type="importmap">. For other CDN libraries: <script src="https://unpkg.com/{lib}@{version}/..."><\/script> (use specific versions, not @latest)
- Each section must be fully self-contained — no dependencies between sections

WEATHER: If a "CURRENT LOCAL WEATHER" block appears in the user message, you MUST use the EXACT weather values provided. NEVER invent weather data.

Return ONLY a raw JSON array of 6 objects. No markdown, no explanation. Each object:
{
  "id": "unique-slug",
  "title": "Short descriptive title",
  "description": "1-2 sentence description of the creative approach",
  "position": 0 through 5,
  "htmlContent": "<section style=\\"...\\">...</section>",
  "category": "Category Label"
}`;
}
function L(e) {
  const t = Object.entries(e);
  return t.length === 0 ? "(no images available)" : t.map(([i, a]) => `- /images/${i} — ${a}`).join(`
`);
}
function D(e, t, i) {
  let a = -1, r = !1, o = !1, l = 0, n = -1;
  for (let s = t; s < e.length; s++) {
    const c = e[s];
    if (o) {
      o = !1;
      continue;
    }
    if (c === "\\" && r) {
      o = !0;
      continue;
    }
    if (c === '"') {
      r = !r;
      continue;
    }
    if (!r) {
      if (c === "{")
        l === 0 && (n = s), l++;
      else if (c === "}" && (l--, l === 0 && n >= 0)) {
        const d = e.slice(n, s + 1);
        try {
          const p = JSON.parse(d);
          i(p, s + 1);
        } catch {
        }
        n = -1;
      }
      if (n >= 0 && l > 0 && s - n > 140 && s - a > 180) {
        const d = R(e.slice(n, s + 1));
        d && (a = s, i(d, t));
      }
    }
  }
}
function R(e) {
  const t = h(e, "id"), i = h(e, "title"), a = h(e, "description"), r = h(e, "category"), o = N(e, "htmlContent"), l = e.match(/"position"\s*:\s*(\d+)/), n = l ? Number(l[1]) : void 0;
  return t === void 0 && i === void 0 && a === void 0 && r === void 0 && o === void 0 && n === void 0 ? null : {
    ...t !== void 0 ? { id: t } : {},
    ...i !== void 0 ? { title: i } : {},
    ...a !== void 0 ? { description: a } : {},
    ...r !== void 0 ? { category: r } : {},
    ...o !== void 0 ? { htmlContent: o } : {},
    ...n !== void 0 ? { position: n } : {},
    _partial: !0
  };
}
function h(e, t) {
  const i = e.match(new RegExp(`"${t}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"`, "s"));
  if (i)
    return b(i[1]);
}
function N(e, t) {
  const i = e.indexOf(`"${t}"`);
  if (i < 0) return;
  const a = e.indexOf(":", i);
  if (a < 0) return;
  const r = e.indexOf('"', a);
  if (r < 0) return;
  let o = e.slice(r + 1);
  return o = o.replace(/",?\s*$/, ""), o = o.replace(/\\u[0-9a-fA-F]{0,3}$/, ""), o = o.replace(/\\$/, ""), b(o);
}
function b(e) {
  return e.replace(/\\"/g, '"').replace(/\\n/g, `
`).replace(/\\r/g, "").replace(/\\t/g, "  ").replace(/\\\\/g, "\\");
}
const A = /\b(weather|temperature|forecast|sunny|rainy|cloudy|snow|wind|humidity|degrees|season|climate|hot|cold|warm|rain|storm|fog)\b/i;
function U(e) {
  return A.test(e);
}
function G(e) {
  return `

---
CURRENT LOCAL WEATHER (USE THESE EXACT VALUES):
City: ${e.city}
Temperature: ${Math.round(e.tempF)}°F
Conditions: ${e.conditions}
Humidity: ${e.humidity}%
---`;
}
function H(e) {
  const t = e ?? /* @__PURE__ */ new Date();
  return `

---
CURRENT DATE AND TIME: ${t.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}, ${t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: !0 })} (server local time)
---`;
}
const I = "https://api.anthropic.com/v1/messages";
function V(e) {
  const t = { ...x, ...e.config }, i = e.prompt + (e.weatherContext ?? "") + (e.dateContext ?? "");
  return t.positions.map((a, r) => {
    const o = `${i}

Generate ONLY ${a.label} from the SIX IDEAS spectrum. Return a JSON array containing exactly 1 object with position: ${a.position}.`;
    return {
      url: I,
      position: a.position,
      delayMs: r === 0 ? 0 : t.staggerDelayMs,
      init: {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": e.apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-beta": "prompt-caching-2024-07-31"
        },
        body: JSON.stringify({
          model: t.model,
          max_tokens: a.maxTokens,
          stream: !0,
          system: [{ type: "text", text: e.systemPrompt, cache_control: { type: "ephemeral" } }],
          messages: [{ role: "user", content: o }]
        }),
        signal: AbortSignal.timeout(t.timeoutMs)
      }
    };
  });
}
const O = "https://api.anthropic.com/v1/messages";
function F(e) {
  return {
    url: O,
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": e.apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: e.model ?? "claude-haiku-4-5-20251001",
        max_tokens: 60,
        system: `You are a creative strategist. Given a brand's identity, suggest one compelling website section idea that would increase visitor engagement. The suggestion should be specific to this brand — not generic. Keep it under 12 words. Return ONLY the suggestion text, no quotes, no explanation.

BRAND CONTEXT:
${e.siteContext.llmContext}`,
        messages: [{ role: "user", content: `Suggest a section idea for position ${e.sectionIndex} on this site.` }]
      })
    }
  };
}
const C = "https://api.anthropic.com/v1/messages";
function Y(e) {
  return {
    url: C,
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": e.apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: e.model ?? "claude-haiku-4-5-20251001",
        max_tokens: 150,
        system: `You are a creative director beginning work on a website section. Given a user's prompt and a brand context, generate exactly 3 short crafting notes (6-10 words each) that show your creative thinking process — what you're considering, researching, or composing for this specific request. Each note should end with an ellipsis (…). Return ONLY a JSON array of 3 strings. No explanation.

BRAND CONTEXT:
${e.siteContext.llmContext}`,
        messages: [{ role: "user", content: e.prompt }]
      })
    }
  };
}
function j(e, t, i, a, r, o) {
  const l = new AbortController();
  return (async () => {
    try {
      const n = {
        "Content-Type": "application/json",
        ...o?.()
      }, s = await fetch(e, {
        method: "POST",
        headers: n,
        body: JSON.stringify(t),
        signal: l.signal
      });
      if (!s.ok) {
        const m = await s.text();
        throw new Error(m || `API error: ${s.status}`);
      }
      const c = s.body.getReader(), d = new TextDecoder();
      let p = "";
      for (; ; ) {
        const { done: m, value: v } = await c.read();
        if (m) break;
        p += d.decode(v, { stream: !0 });
        const g = p.split(`

`);
        p = g.pop();
        for (const E of g) {
          const f = E.trim();
          if (!f.startsWith("data: ")) continue;
          const y = f.slice(6);
          if (y === "[DONE]") {
            a();
            return;
          }
          try {
            const u = JSON.parse(y);
            if (u.error) {
              r(new Error(u.error));
              return;
            }
            i(u);
          } catch {
          }
        }
      }
      a();
    } catch (n) {
      if (l.signal.aborted) return;
      r(n instanceof Error ? n : new Error(String(n)));
    }
  })(), { cancel: () => l.abort() };
}
function $(e) {
  const t = e ?? T(process.cwd(), "turley.context.json"), i = w(t, "utf-8"), a = JSON.parse(i);
  return {
    llmContext: a.llmContext || "",
    cssVariables: a.cssVariables || {},
    imageDescriptions: a.imageDescriptions || {}
  };
}
export {
  x as DEFAULT_CONFIG,
  S as DEFAULT_POSITIONS,
  Y as buildCraftNotesRequest,
  H as buildDateContext,
  V as buildGenerateIdeaRequests,
  L as buildImageCatalog,
  F as buildSuggestPromptRequest,
  M as buildSystemPrompt,
  G as buildWeatherContext,
  U as detectWeatherPrompt,
  D as extractAndEmitIdeas,
  $ as loadContext,
  j as streamIdeas
};

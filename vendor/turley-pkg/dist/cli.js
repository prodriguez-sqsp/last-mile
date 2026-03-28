#!/usr/bin/env node
import { readFileSync as p, existsSync as g, readdirSync as C, statSync as I, writeFileSync as O } from "node:fs";
import { join as m, relative as S, basename as $, extname as k } from "node:path";
import { createInterface as v } from "node:readline";
const j = /* @__PURE__ */ new Set([".jpg", ".jpeg", ".png", ".webp"]), b = [/theme/i, /token/i, /design/i, /brand/i, /palette/i], P = /--([\w-]+)\s*:\s*([^;]+)/g, y = 50, F = 30, N = 5, R = 3e3;
function M(e) {
  const t = _(e), n = L(e), { code: s, files: a, vars: o } = W(e), l = V(e, t);
  for (const [f, w] of Object.entries(l.vars))
    n[f] || (n[f] = w);
  for (const [f, w] of Object.entries(o))
    n[f] || (n[f] = w);
  const i = H(e), r = G(e), u = D(t), d = B(e), c = [s, l.code].filter(Boolean).join(`

`), h = [...a, ...l.files];
  return {
    projectName: t.name || "unknown",
    projectDescription: t.description || "",
    cssVariables: n,
    markdownContent: i,
    imageFiles: r,
    rawThemeCode: c,
    detectedFramework: u,
    themeSourceFiles: h,
    siteContent: d
  };
}
function _(e) {
  try {
    return JSON.parse(p(m(e, "package.json"), "utf-8"));
  } catch {
    return {};
  }
}
function D(e) {
  const t = {
    ...e.dependencies || {},
    ...e.devDependencies || {}
  }, n = [];
  return t.react ? n.push(`React ${t.react.replace(/[\^~]/, "")}`) : t.vue ? n.push(`Vue ${t.vue.replace(/[\^~]/, "")}`) : t.svelte && n.push("Svelte"), t.vite ? n.push("Vite") : t.next ? n.push("Next.js") : t.nuxt && n.push("Nuxt"), t.typescript && n.push("TypeScript"), t.tailwindcss && n.push("Tailwind CSS"), n.join(" + ") || "Unknown";
}
function L(e) {
  const t = {}, n = E(e, (s) => s.endsWith(".css") && !s.includes("node_modules"));
  for (const s of n)
    try {
      const a = p(s, "utf-8");
      for (const o of a.matchAll(P)) {
        const l = `--${o[1]}`, i = o[2].trim();
        !t[l] && Object.keys(t).length < y && (t[l] = i);
      }
    } catch {
    }
  return t;
}
function W(e) {
  const t = E(
    e,
    (o) => (o.endsWith(".ts") || o.endsWith(".tsx") || o.endsWith(".js")) && !o.includes("node_modules") && b.some((l) => l.test(o))
  ), n = [], s = [], a = {};
  for (const o of t.slice(0, 5))
    try {
      const l = p(o, "utf-8"), i = S(e, o);
      n.push(`// --- ${i} ---
${l.slice(0, 3e3)}`), s.push(i);
      for (const r of l.matchAll(/['"](-{2}[\w-]+)['"]\s*:\s*['"]([^'"]+)['"]/g))
        Object.keys(a).length < y && (a[r[1]] = r[2]);
    } catch {
    }
  return { code: n.join(`

`), files: s, vars: a };
}
function V(e, t) {
  const n = Object.keys({ ...t.dependencies || {}, ...t.devDependencies || {} }), s = [], a = [], o = {}, l = n.filter(
    (i) => b.some((r) => r.test(i)) || i.includes("foundation") || i.includes("ui-kit") || i.includes("design") || i.includes("style")
  );
  for (const i of l) {
    const r = m(e, "node_modules", i);
    if (!g(r)) continue;
    const u = E(
      r,
      (d) => (d.endsWith(".ts") || d.endsWith(".tsx") || d.endsWith(".js") || d.endsWith(".d.ts")) && b.some((c) => c.test($(d))),
      3
    );
    for (const d of u.slice(0, 3))
      try {
        const c = p(d, "utf-8"), h = `${i}/${S(r, d)}`;
        s.push(`// --- ${h} ---
${c.slice(0, 3e3)}`), a.push(h);
        for (const f of c.matchAll(/['"](-{2}[\w-]+)['"]\s*:\s*['"]([^'"]+)['"]/g))
          Object.keys(o).length < y && (o[f[1]] = f[2]);
      } catch {
      }
    for (const d of ["dist/index.js", "dist/index.mjs", "src/index.ts"]) {
      const c = m(r, d);
      if (g(c))
        try {
          const h = p(c, "utf-8");
          for (const f of h.matchAll(/['"](-{2}[\w-]+)['"]\s*:\s*['"]([^'"]+)['"]/g))
            Object.keys(o).length < y && (o[f[1]] = f[2]);
          (h.includes("--") && h.includes("hsl") || h.includes("font-family")) && (s.push(`// --- ${i}/dist (theme excerpts) ---
${U(h)}`), a.push(`${i}/dist`));
        } catch {
        }
    }
  }
  return { code: s.join(`

`), files: a, vars: o };
}
function U(e) {
  const t = [], n = e.split(`
`);
  for (let s = 0; s < n.length && t.length < 50; s++) {
    const a = n[s];
    if (a.includes("--") && (a.includes("hsl") || a.includes("#") || a.includes("font"))) {
      const o = Math.max(0, s - 2), l = Math.min(n.length, s + 3);
      t.push(n.slice(o, l).join(`
`)), s = l;
    }
  }
  return t.join(`
...
`).slice(0, 3e3);
}
function B(e) {
  const t = E(
    e,
    (s) => (s.endsWith(".tsx") || s.endsWith(".jsx")) && !s.includes("node_modules") && !s.includes(".test.") && !s.includes(".spec.")
  ), n = [];
  for (const s of t.slice(0, 15))
    try {
      const a = p(s, "utf-8"), o = S(e, s), l = [];
      for (const i of a.matchAll(/>([A-Z][^<>{}\n]{5,80})</g)) {
        const r = i[1].trim();
        r && !r.includes("${") && !r.includes("//") && !r.startsWith("import") && l.push(`  text: "${r}"`);
      }
      for (const i of a.matchAll(/['"`]([A-Z][^'"`\n]{20,200})['"`]/g)) {
        const r = i[1].trim();
        !r.includes("${") && !r.includes("//") && !r.includes("import") && !r.includes("node_modules") && l.push(`  content: "${r.slice(0, 120)}"`);
      }
      for (const i of a.matchAll(/#([0-9a-fA-F]{3,8})\b/g))
        l.push(`  color: #${i[1]}`);
      for (const i of a.matchAll(/font-?[Ff]amily['":\s]+['"]?([^'";\n}]+)/g))
        l.push(`  font: ${i[1].trim()}`);
      for (const i of a.matchAll(/\[(['"]\w+['"],?\s*){2,}\]/g))
        l.push(`  nav: ${i[0]}`);
      l.length > 0 && n.push(`// --- ${o} ---
${[...new Set(l)].slice(0, 15).join(`
`)}`);
    } catch {
    }
  return n.join(`

`).slice(0, 4e3);
}
function H(e) {
  const t = ["README.md", "CLAUDE.md", "DESIGN_SPEC.md", "WORKLOG.md"].map((n) => m(e, n)).filter((n) => g(n));
  try {
    const n = C(e).filter((s) => s.endsWith(".md") && !t.some((a) => a.endsWith(s))).map((s) => m(e, s));
    t.push(...n);
  } catch {
  }
  return t.slice(0, N).map((n) => {
    try {
      const s = p(n, "utf-8"), a = S(e, n), o = s.slice(0, R);
      return `## ${a}
${o}`;
    } catch {
      return "";
    }
  }).filter(Boolean);
}
function G(e) {
  const t = [];
  for (const n of ["public", "src", "assets", "static"]) {
    const s = m(e, n);
    if (!g(s)) continue;
    const a = E(
      s,
      (o) => j.has(k(o).toLowerCase()) && !o.includes("node_modules")
    );
    for (const o of a) {
      if (t.length >= F) break;
      t.push(S(e, o));
    }
  }
  return t;
}
function E(e, t, n = 5) {
  const s = [];
  function a(o, l) {
    if (!(l > n))
      try {
        const i = C(o);
        for (const r of i) {
          if (r.startsWith(".") || r === "node_modules" || r === "dist" || r === "build") continue;
          const u = m(o, r);
          try {
            const d = I(u);
            d.isDirectory() ? a(u, l + 1) : d.isFile() && t(u) && s.push(u);
          } catch {
          }
        }
      } catch {
      }
  }
  return a(e, 0), s;
}
const Y = "https://api.anthropic.com/v1/messages", A = "claude-sonnet-4-5-20250929", J = `You are a brand analyst and creative director. Given a project's source code signals, synthesize a comprehensive brand context for AI-powered website section generation.

CRITICAL DISTINCTION: If this project is a site builder, editor, or CMS tool, your context must describe THE WEBSITE BEING BUILT — not the editor/tool UI itself. The editor's dark chrome, toolbar icons, and IDE styling are irrelevant. Focus on the end-user website: its colors, fonts, imagery, content, and aesthetic. Look at theme presets, section content, hardcoded headlines, site navigation, and hero/portfolio/about sections to understand the WEBSITE brand.

You MUST output valid JSON with exactly these three fields:

1. "llmContext" — A 1000-2000 word brand narrative about THE WEBSITE (not the tool). Cover ALL of these sections:
   - What the website is and its purpose (the site being built/viewed, not the editor tool)
   - BRAND AESTHETIC: Visual style, mood, design philosophy (e.g. "Minimal, refined, unhurried")
   - WRITTEN TONE: Voice characteristics, how copy should sound
   - HEADLINE EXAMPLES: 5-6 example headlines in the brand voice (2-5 words each)
   - BODY TEXT EXAMPLES: 2-3 example sentences in the brand voice
   - COLOR PALETTE: Describe the website's colors and how they're used (NOT the editor's dark theme)
   - TYPOGRAPHY PATTERNS: Font families, weights, sizes, how they pair on the website
   - IMAGE SUBJECTS: What kind of imagery fits the brand
   - KEY REFERENCES: Notable features, products, or brand elements
   - 3D VISUAL VOCABULARY: How the brand translates to Three.js scenes — materials (roughness, metalness), lighting (warm vs cool), camera behavior, atmospheric effects. Be specific with MeshPhysicalMaterial properties.

2. "cssVariables" — The WEBSITE's CSS custom properties as a Record<string, string>. Focus on theme tokens that define the website's visual identity (accent colors, font families, background/text colors), NOT editor UI variables. Take the raw CSS variables found and ADD a human-readable description in parentheses after each value. Example:
   "--accent-hsl": "350, 60%, 65% (warm rose accent for interactive elements and buttons)"
   "--heading-font-family": "\\"Clarkson\\", Helvetica, sans-serif (clean geometric sans-serif for headings)"

3. "imageDescriptions" — A Record<string, string> mapping each image filename to a one-sentence description. Focus on WEBSITE content images (hero photos, portfolio shots, product images), not tool/editor UI icons. Only include images that would appear on the website itself. Skip SVG icons that are clearly editor UI elements (toolbar icons, block type icons, navigation glyphs).

The output must be ONLY the JSON object — no markdown, no explanation, no wrapping.`;
async function X(e, t) {
  const n = Object.entries(e.cssVariables).map(([c, h]) => `  ${c}: ${h}`).join(`
`), s = e.imageFiles.map((c) => `  - ${c}`).join(`
`), a = `PROJECT: ${e.projectName}${e.projectDescription ? ` — ${e.projectDescription}` : ""}
FRAMEWORK: ${e.detectedFramework}

CSS CUSTOM PROPERTIES FOUND:
${n || "  (none found)"}

THEME SOURCE CODE:
${e.rawThemeCode || "  (no theme files found)"}

WEBSITE CONTENT SIGNALS (text, colors, fonts extracted from components):
${e.siteContent || "  (no site content extracted)"}

PROJECT DOCUMENTATION:
${e.markdownContent.join(`

---

`) || "  (no documentation found)"}

IMAGE FILES:
${s || "  (no images found)"}`, o = await fetch(Y, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": t,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: A,
      max_tokens: 4096,
      system: J,
      messages: [{ role: "user", content: a }]
    })
  });
  if (!o.ok) {
    const c = await o.text();
    throw new Error(`Anthropic API error ${o.status}: ${c}`);
  }
  const i = (await o.json()).content?.[0]?.text?.trim();
  if (!i) throw new Error("Empty response from API");
  let r = i;
  const u = i.indexOf("```");
  if (u >= 0) {
    const c = i.indexOf(`
`, u), h = i.lastIndexOf("```");
    c >= 0 && h > c && (r = i.slice(c + 1, h).trim());
  }
  const d = JSON.parse(r);
  if (!d.llmContext || !d.cssVariables)
    throw new Error("Invalid response structure — missing llmContext or cssVariables");
  return {
    ...d,
    imageDescriptions: d.imageDescriptions || {},
    _meta: {
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      turleyVersion: "0.1.0",
      model: A
    }
  };
}
const T = "turley.context.json";
async function x(e) {
  const t = v({ input: process.stdin, output: process.stderr });
  return new Promise((n) => {
    t.question(e, (s) => {
      t.close(), n(s.trim());
    });
  });
}
async function K() {
  const e = process.argv.slice(2);
  e[0] !== "init" && (console.error("Usage: turley init [--api-key KEY] [--dir PATH] [--force]"), process.exit(1));
  let t = process.env.ANTHROPIC_API_KEY || "", n = process.cwd(), s = !1;
  for (let c = 1; c < e.length; c++) {
    if (e[c] === "--api-key" && e[c + 1]) {
      t = e[++c];
      continue;
    }
    if (e[c] === "--dir" && e[c + 1]) {
      n = e[++c];
      continue;
    }
    if (e[c] === "--force") {
      s = !0;
      continue;
    }
  }
  const a = m(n, T);
  g(a) && !s && (await x(`${T} already exists. Regenerate? (y/N) `)).toLowerCase() !== "y" && (console.log("Aborted."), process.exit(0)), console.log(`
Scanning project: ${n}
`);
  const o = M(n), l = Object.keys(o.cssVariables).length, i = o.imageFiles.length, r = o.markdownContent.length, u = o.themeSourceFiles, d = o.siteContent.length > 0;
  if (console.log("Found:"), l > 0) {
    const c = u.length > 0 ? ` (from ${u.join(", ")})` : "";
    console.log(`  ${l} CSS custom properties${c}`);
  }
  i > 0 && console.log(`  ${i} image${i !== 1 ? "s" : ""}`), r > 0 && console.log(`  ${r} doc${r !== 1 ? "s" : ""}`), d && console.log("  Site content extracted (text, colors, fonts)"), console.log(`  Detected: ${o.detectedFramework}`), l === 0 && r === 0 && !d && console.log(`
  Limited brand signals found. The generated context may need more editing.`), t || (t = await x(`
Enter your Anthropic API key: `), t || (console.error("API key required. Set ANTHROPIC_API_KEY or use --api-key."), process.exit(1))), console.log(`
Generating brand context...`);
  try {
    const c = await X(o, t), h = JSON.stringify(c, null, 2);
    O(a, h + `
`, "utf-8"), console.log(`
✓ Created ${T}`), console.log(`
Review the file and edit if needed — it's used for all future generation.`);
  } catch (c) {
    console.error(`
Failed: ${c instanceof Error ? c.message : c}`), process.exit(1);
  }
}
K();

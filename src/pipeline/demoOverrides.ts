// All-hands demo overrides.
//
// When the agent demos the "Make it real" flow on the Club Fitting PDP
// and asks for a "comparison chart", we don't want to roll the dice on
// an on-the-fly LLM call. This module supplies three hand-crafted,
// brand-faithful comparison-chart designs that are streamed into the
// idea pipeline as if the model produced them.
//
// To extend this for additional demo scripts:
//   1. Add a new entry to DEMO_SCRIPTS with a `match()` predicate.
//   2. Provide an `ideas` array — same shape as IdeaItem.
// `useIdeaGeneration.generate` will call `match()` against the active
// page + prompt and short-circuit the LLM if any script matches.
import type { IdeaItem } from '../hooks/useIdeaGeneration'
import type { SitePageId } from '../utils/sitePages'

export interface DemoScript {
  /**
   * True when this canned response should be used for the given
   * activePageId + prompt. The prompt is normalized (lowercased,
   * trimmed) before invocation.
   */
  match: (activePageId: SitePageId, prompt: string) => boolean
  /** Three (or more) idea variants that get streamed into the carousel. */
  ideas: IdeaItem[]
}

// ── Shared brand tokens (kept literal inside the iframe HTML below) ─────────
//
// These mirror the constants in `src/components/river/shared.tsx` so the demo
// sections feel native. We keep them as literal strings here because
// the generated HTML is rendered inside a sandboxed iframe and can't
// import from the parent app.
// Matches the PDP's PAGE_BG (`#fffaef`) — the warm cream backdrop where
// these demo-override sections currently stream in. Earlier candidates:
// the lastmile-demo's `#F6F2EA` (gray-beige) and the homepage's
// `#F1ECE3` (cooler gray-beige) — both visually clashed with the
// surrounding PDP cream. `#fffaef` is the contextual match.
const RIVER_BG = '#fffaef'
const RIVER_FG = '#0E0E0E'
const RIVER_FG_MUTED = '#5C5C5C'
const RIVER_FG_FAINT = '#9E9E9E'
const RIVER_BORDER = 'rgba(14,14,14,0.18)'
const RIVER_BORDER_STRONG = 'rgba(14,14,14,0.45)'
const RIVER_DARK = '#0D0D0D'
const RIVER_INK = '#FAFAFA'
const RIVER_FONT = '"Geist", "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif'
const RIVER_MONO =
  '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'

// ── Launch-monitor rows (driver and alternate club categories) ─────────────

type CatKey = 'driver' | 'fairway' | 'irons' | 'wedges'

interface ClubMetricRow {
  model: string
  brand: string
  ballSpeed: string
  launch: string
  spin: string
  dispersion: string
  carry: string
  loft: string
  lie: string
  length: string
  swingWt: string
  fitted: boolean
}

/** Driver heads — Variant A table; subset reused elsewhere. */
const DRIVER_HEADS: ClubMetricRow[] = [
  {
    model: 'Stealth 2 Plus',
    brand: 'TaylorMade',
    ballSpeed: '162.4',
    launch: '10.2°',
    spin: '2,480',
    dispersion: '28 yds',
    carry: '284 yds',
    loft: '9.0°',
    lie: '58.5°',
    length: '45.75"',
    swingWt: 'D3',
    fitted: false,
  },
  {
    model: 'AeroJet LS',
    brand: 'Cobra',
    ballSpeed: '161.1',
    launch: '9.6°',
    spin: '2,290',
    dispersion: '31 yds',
    carry: '281 yds',
    loft: '9.0°',
    lie: '58.0°',
    length: '45.50"',
    swingWt: 'D4',
    fitted: false,
  },
  {
    model: 'Paradym Triple Diamond',
    brand: 'Callaway',
    ballSpeed: '163.0',
    launch: '10.8°',
    spin: '2,350',
    dispersion: '22 yds',
    carry: '289 yds',
    loft: '8.5°',
    lie: '59.0°',
    length: '45.63"',
    swingWt: 'D2',
    fitted: true,
  },
  {
    model: 'TSR3',
    brand: 'Titleist',
    ballSpeed: '160.8',
    launch: '11.1°',
    spin: '2,620',
    dispersion: '34 yds',
    carry: '276 yds',
    loft: '10.0°',
    lie: '58.0°',
    length: '45.50"',
    swingWt: 'D3',
    fitted: false,
  },
]

const FAIRWAY_HEADS: ClubMetricRow[] = [
  {
    model: 'Qi10 Tour',
    brand: 'TaylorMade',
    ballSpeed: '151.2',
    launch: '11.4°',
    spin: '3,890',
    dispersion: '26 yds',
    carry: '248 yds',
    loft: '15.0°',
    lie: '58.5°',
    length: '43.25"',
    swingWt: 'D2',
    fitted: false,
  },
  {
    model: 'G430 Max',
    brand: 'Ping',
    ballSpeed: '152.6',
    launch: '12.1°',
    spin: '3,720',
    dispersion: '23 yds',
    carry: '252 yds',
    loft: '15.0°',
    lie: '59.0°',
    length: '43.00"',
    swingWt: 'D1',
    fitted: true,
  },
  {
    model: 'Paradym Ai Smoke',
    brand: 'Callaway',
    ballSpeed: '150.4',
    launch: '10.9°',
    spin: '4,050',
    dispersion: '29 yds',
    carry: '244 yds',
    loft: '16.5°',
    lie: '58.0°',
    length: '43.13"',
    swingWt: 'D3',
    fitted: false,
  },
  {
    model: 'TSR2',
    brand: 'Titleist',
    ballSpeed: '149.8',
    launch: '11.8°',
    spin: '4,180',
    dispersion: '31 yds',
    carry: '241 yds',
    loft: '16.5°',
    lie: '58.5°',
    length: '42.88"',
    swingWt: 'D2',
    fitted: false,
  },
]

const IRON_HEADS: ClubMetricRow[] = [
  {
    model: 'P·7MC',
    brand: 'TaylorMade',
    ballSpeed: '128.4',
    launch: '17.2°',
    spin: '6,420',
    dispersion: '18 yds',
    carry: '189 yds',
    loft: '30°',
    lie: '62.0°',
    length: '37.75"',
    swingWt: 'D2',
    fitted: false,
  },
  {
    model: 'i530',
    brand: 'Ping',
    ballSpeed: '127.9',
    launch: '18.0°',
    spin: '6,280',
    dispersion: '19 yds',
    carry: '187 yds',
    loft: '31°',
    lie: '61.5°',
    length: '37.63"',
    swingWt: 'D1',
    fitted: false,
  },
  {
    model: 'T200',
    brand: 'Titleist',
    ballSpeed: '129.8',
    launch: '17.6°',
    spin: '6,040',
    dispersion: '16 yds',
    carry: '193 yds',
    loft: '29°',
    lie: '62.5°',
    length: '37.88"',
    swingWt: 'D2',
    fitted: true,
  },
  {
    model: 'Apex CB',
    brand: 'Callaway',
    ballSpeed: '127.1',
    launch: '17.0°',
    spin: '6,510',
    dispersion: '21 yds',
    carry: '185 yds',
    loft: '30°',
    lie: '62.0°',
    length: '37.50"',
    swingWt: 'D3',
    fitted: false,
  },
]

const WEDGE_HEADS: ClubMetricRow[] = [
  {
    model: 'MG4',
    brand: 'TaylorMade',
    ballSpeed: '96.2',
    launch: '32.4°',
    spin: '9,540',
    dispersion: '12 yds',
    carry: '118 yds',
    loft: '56°',
    lie: '64.0°',
    length: '35.75"',
    swingWt: 'D4',
    fitted: false,
  },
  {
    model: 'SM10',
    brand: 'Vokey / Titleist',
    ballSpeed: '97.0',
    launch: '33.1°',
    spin: '9,820',
    dispersion: '11 yds',
    carry: '121 yds',
    loft: '56°',
    lie: '64.5°',
    length: '35.63"',
    swingWt: 'D5',
    fitted: true,
  },
  {
    model: 'Glide 4.0',
    brand: 'Ping',
    ballSpeed: '95.5',
    launch: '31.9°',
    spin: '9,210',
    dispersion: '14 yds',
    carry: '116 yds',
    loft: '58°',
    lie: '63.5°',
    length: '35.50"',
    swingWt: 'D4',
    fitted: false,
  },
  {
    model: 'JAWS Raw',
    brand: 'Callaway',
    ballSpeed: '94.8',
    launch: '32.0°',
    spin: '9,450',
    dispersion: '13 yds',
    carry: '117 yds',
    loft: '56°',
    lie: '64.0°',
    length: '35.50"',
    swingWt: 'D4',
    fitted: false,
  },
]

const CONSOLE_BY_CAT: Record<CatKey, ClubMetricRow[]> = {
  driver: [
    { ...DRIVER_HEADS[0], fitted: true },
    { ...DRIVER_HEADS[1], fitted: false },
    { ...DRIVER_HEADS[2], fitted: false },
    { ...DRIVER_HEADS[3], fitted: false },
  ],
  fairway: FAIRWAY_HEADS,
  irons: IRON_HEADS,
  wedges: WEDGE_HEADS,
}

/** Which column wins each metric for DRIVER_HEADS (0–3) — for editorial underlines. */
const DRIVER_OPTIMAL: Record<string, number> = {
  ballSpeed: 2,
  launch: 3,
  spin: 1,
  dispersion: 2,
  carry: 2,
  loft: 2,
  lie: 2,
  length: 0,
  swingWt: 2,
}

function editorialOpt(on: boolean): string {
  return on ? ' cf-cell--opt' : ''
}

function metricOpt(on: boolean): string {
  return on ? ' cf-m--opt' : ''
}

// ── Variant A — Editorial spec sheet (cream, hairlines, magazine calm) ─────

function buildEditorialDriverSheet(): string {
  const cols = DRIVER_HEADS.map((c) => {
    const pill = c.fitted
      ? `<span class="cf-pill cf-pill--fitted">Fitted</span>`
      : ''
    return `<th scope="col" class="cf-col${c.fitted ? ' cf-col--fitted' : ''}">
      <div class="cf-col__inner">
        <span class="cf-col__model">${c.model}</span>
        <span class="cf-col__brand">${c.brand}</span>
        ${pill}
      </div>
    </th>`
  }).join('')

  const metricRows: Array<{ key: string; label: string; pick: (c: ClubMetricRow) => string }> = [
    { key: 'ballSpeed', label: 'Ball speed', pick: (c) => `${c.ballSpeed} mph` },
    { key: 'launch', label: 'Launch angle', pick: (c) => c.launch },
    { key: 'spin', label: 'Spin rate', pick: (c) => `${c.spin} rpm` },
    { key: 'dispersion', label: 'Dispersion', pick: (c) => c.dispersion },
    { key: 'carry', label: 'Carry', pick: (c) => c.carry },
    { key: 'loft', label: 'Loft', pick: (c) => c.loft },
    { key: 'lie', label: 'Lie', pick: (c) => c.lie },
    { key: 'length', label: 'Length', pick: (c) => c.length },
    { key: 'swingWt', label: 'Swing weight', pick: (c) => c.swingWt },
  ]

  const body = metricRows
    .map((row) => {
      const optimalIdx = DRIVER_OPTIMAL[row.key] ?? 0
      const cells = DRIVER_HEADS.map((c, ci) => {
        const optimal = ci === optimalIdx
        return `<td class="cf-cell${c.fitted ? ' cf-cell--fitted' : ''}${editorialOpt(optimal)}">${row.pick(c)}</td>`
      }).join('')
      return `<tr><th scope="row" class="cf-metric-label">${row.label}</th>${cells}</tr>`
    })
    .join('')

  return `<section data-section-theme="light" data-cf-variant="editorial" style="background:${RIVER_BG};color:${RIVER_FG};font-family:${RIVER_FONT};font-weight:300;-webkit-font-smoothing:antialiased;padding:64px 28px 64px;letter-spacing:-0.01em;">
  <style>
    /* Beat the foundation's [data-section-theme] { background: var(--theme-bg) }
       rule that gets injected post-commit. We need cream edge-to-edge regardless
       of which section theme the host assigns. */
    html, body { background: ${RIVER_BG} !important; }
    [data-cf-variant="editorial"][data-section-theme] { background: ${RIVER_BG} !important; padding: 64px 28px !important; }
    [data-cf-variant="editorial"] .cf-wrap { max-width: 1120px; margin: 0 auto; }
    [data-cf-variant="editorial"] .cf-sessionbar { display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px 20px; padding-bottom: 20px; margin-bottom: 24px; border-bottom: 1px solid ${RIVER_BORDER}; font-size: 13px; color: ${RIVER_FG_MUTED}; }
    [data-cf-variant="editorial"] .cf-sessionbar strong { color: ${RIVER_FG}; font-weight: 400; }
    [data-cf-variant="editorial"] .cf-sessionbar span.d { color: ${RIVER_FG_FAINT}; }
    [data-cf-variant="editorial"] .cf-eyebrow { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: ${RIVER_FG_MUTED}; margin: 0 0 16px; }
    [data-cf-variant="editorial"] .cf-headline { margin: 0 0 14px; font-size: 48px; font-weight: 300; letter-spacing: -0.03em; line-height: 1.06; max-width: 780px; color: ${RIVER_FG}; }
    [data-cf-variant="editorial"] .cf-sub { margin: 0 0 36px; font-size: 16px; font-weight: 300; color: ${RIVER_FG_MUTED}; max-width: 640px; line-height: 1.55; }
    [data-cf-variant="editorial"] .cf-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 28px; }
    [data-cf-variant="editorial"] .cf-seg { padding: 8px 18px; border-radius: 999px; border: 1px solid ${RIVER_BORDER}; font-size: 12px; color: ${RIVER_FG_MUTED}; background: transparent; }
    [data-cf-variant="editorial"] .cf-seg.is-on { background: ${RIVER_DARK}; color: ${RIVER_INK}; border-color: ${RIVER_DARK}; }
    [data-cf-variant="editorial"] .cf-export { margin-left: auto; padding: 8px 20px; border-radius: 999px; border: 1px solid ${RIVER_BORDER_STRONG}; font-size: 12px; color: ${RIVER_FG}; background: rgba(14,14,14,0.03); }
    [data-cf-variant="editorial"] .cf-table-shell { border: 1px solid ${RIVER_BORDER}; border-radius: 2px; overflow: hidden; }
    [data-cf-variant="editorial"] table { width: 100%; border-collapse: collapse; }
    [data-cf-variant="editorial"] thead th { text-align: left; font-weight: 300; vertical-align: bottom; padding: 22px 18px 18px; border-bottom: 1px solid ${RIVER_BORDER}; background: rgba(14,14,14,0.02); }
    [data-cf-variant="editorial"] .cf-corner { color: ${RIVER_FG_MUTED}; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; width: 120px; }
    [data-cf-variant="editorial"] .cf-col--fitted { background: rgba(14,14,14,0.045); }
    [data-cf-variant="editorial"] .cf-col__inner { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
    [data-cf-variant="editorial"] .cf-col__model { font-size: 17px; letter-spacing: -0.02em; color: ${RIVER_FG}; }
    [data-cf-variant="editorial"] .cf-col__brand { font-size: 12px; color: ${RIVER_FG_MUTED}; letter-spacing: -0.005em; }
    [data-cf-variant="editorial"] .cf-pill--fitted { display: inline-flex; margin-top: 8px; padding: 4px 10px; border-radius: 999px; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; background: ${RIVER_DARK}; color: ${RIVER_INK}; border: 1px solid ${RIVER_DARK}; }
    [data-cf-variant="editorial"] tbody th { text-align: left; padding: 16px 22px; font-size: 13px; font-weight: 300; color: ${RIVER_FG_MUTED}; border-bottom: 1px solid ${RIVER_BORDER}; width: 148px; }
    [data-cf-variant="editorial"] td { padding: 16px 18px; font-size: 14px; font-weight: 300; color: ${RIVER_FG}; border-bottom: 1px solid ${RIVER_BORDER}; }
    [data-cf-variant="editorial"] tbody tr:last-child th, [data-cf-variant="editorial"] tbody tr:last-child td { border-bottom: none; }
    [data-cf-variant="editorial"] .cf-cell--fitted { background: rgba(14,14,14,0.04); }
    [data-cf-variant="editorial"] .cf-cell--opt { box-shadow: inset 0 -1px 0 0 ${RIVER_FG}; }
    [data-cf-variant="editorial"] .cf-foot { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 28px; margin-top: 36px; padding-top: 36px; border-top: 1px solid ${RIVER_BORDER}; }
    [data-cf-variant="editorial"] .cf-thesis p { margin: 0 0 14px; font-size: 17px; line-height: 1.65; letter-spacing: -0.02em; color: ${RIVER_FG}; }
    [data-cf-variant="editorial"] .cf-thesis p:last-child { margin-bottom: 0; color: ${RIVER_FG_MUTED}; font-size: 15px; }
    [data-cf-variant="editorial"] .cf-reco { background: #FFFFFF; border: 1px solid ${RIVER_BORDER}; border-radius: 4px; padding: 28px 28px 26px; }
    [data-cf-variant="editorial"] .cf-reco h4 { margin: 0 0 8px; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: ${RIVER_FG_MUTED}; font-weight: 300; }
    [data-cf-variant="editorial"] .cf-reco .cf-reco-head { font-size: 22px; font-weight: 300; letter-spacing: -0.025em; margin-bottom: 14px; color: ${RIVER_FG}; }
    [data-cf-variant="editorial"] .cf-reco dl { margin: 0; display: grid; gap: 10px; }
    [data-cf-variant="editorial"] .cf-reco dt { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: ${RIVER_FG_FAINT}; }
    [data-cf-variant="editorial"] .cf-reco dd { margin: 0; font-size: 14px; color: ${RIVER_FG_MUTED}; }
    [data-cf-variant="editorial"] .cf-build { margin-top: 22px; display: inline-flex; align-items: center; justify-content: center; padding: 13px 26px; border-radius: 999px; border: 1px solid ${RIVER_DARK}; background: ${RIVER_DARK}; color: ${RIVER_INK}; font-size: 13px; letter-spacing: -0.005em; cursor: default; }
  </style>

  <div class="cf-wrap">
    <div class="cf-sessionbar">
      <strong>Session ID: 447-B</strong>
      <span class="d">·</span>
      <span>River TrackMan · Indoor bay 2</span>
      <span class="d">·</span>
      <span>11 May 2026</span>
    </div>
    <p class="cf-eyebrow">Telemetry</p>
    <h2 class="cf-headline">Driver fit analysis</h2>
    <p class="cf-sub">Launch-monitor captures from a neutral baseline swing. Values are normalized for head-only comparison at your measured swing speed window.</p>

    <div class="cf-controls" aria-hidden="true">
      <span class="cf-seg is-on">Driver</span>
      <span class="cf-seg">Fairway</span>
      <span class="cf-seg">Irons</span>
      <span class="cf-seg">Wedges</span>
      <span class="cf-export">Export CSV</span>
    </div>

    <div class="cf-table-shell">
      <table>
        <thead><tr><th scope="col" class="cf-corner">Model</th>${cols}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>

    <div class="cf-foot">
      <div class="cf-thesis">
        <p>Fitter thesis: your delivery wants a low-spin window without giving up center-face speed. The Triple Diamond preserves ball speed while tightening lateral spread — it stays in the air on mishits but doesn’t over-spin when you cover it.</p>
        <p>We’ll pair length and swing weight so the head feels light enough to close without pulling hooks under pressure.</p>
      </div>
      <div class="cf-reco">
        <h4>Primary recommendation</h4>
        <div class="cf-reco-head">Callaway Paradym Triple Diamond</div>
        <dl>
          <div><dt>Shaft</dt><dd>Fujikura Ventus TR Blue 6-X, tipped 0.5&quot;</dd></div>
          <div><dt>Grip</dt><dd>Golf Pride Z-Grip Cord, 2 wraps, 58R</dd></div>
        </dl>
        <span class="cf-build">Build spec sheet</span>
      </div>
    </div>
  </div>
</section>`
}

// ── Variant B — Interactive fit console (dark card, tabbed datasets) ─────────

/** Mark optimal per column for a set of rows (numeric parse where needed). */
function consoleRowHtml(rows: ClubMetricRow[]): string {
  const bs = rows.map((r) => parseFloat(r.ballSpeed))
  const launch = rows.map((r) => parseFloat(r.launch))
  const spin = rows.map((r) => parseInt(r.spin.replace(/,/g, ''), 10))
  const disp = rows.map((r) => parseInt(r.dispersion, 10))
  const carry = rows.map((r) => parseInt(r.carry, 10))

  const idxMax = (arr: number[]) => arr.indexOf(Math.max(...arr))
  const idxMin = (arr: number[]) => arr.indexOf(Math.min(...arr))

  const iBs = idxMax(bs)
  const iLaunch = idxMax(launch)
  const iSpin = idxMin(spin)
  const iDisp = idxMin(disp)
  const iCarry = idxMax(carry)

  return rows
    .map((c, ri) => {
      const fitCls = c.fitted ? ' cf-r--fitted' : ''
      const pill = c.fitted ? '<span class="flag cf-pill-fit">Fitted</span>' : ''
      return `<tr class="cf-r${fitCls}">
      <td class="cf-r-model">
        <span class="cf-r-model__n">${c.model}</span>
        <span class="cf-r-model__b">${c.brand}</span>
        ${pill}
      </td>
      <td class="cf-m${metricOpt(ri === iBs)}">${c.ballSpeed} <span class="cf-u">mph</span></td>
      <td class="cf-m${metricOpt(ri === iLaunch)}">${c.launch}</td>
      <td class="cf-m${metricOpt(ri === iSpin)}">${c.spin} <span class="cf-u">rpm</span></td>
      <td class="cf-m${metricOpt(ri === iDisp)}">${c.dispersion}</td>
      <td class="cf-m${metricOpt(ri === iCarry)}">${c.carry}</td>
    </tr>`
    })
    .join('')
}

function buildFitConsole(): string {
  const cats: CatKey[] = ['driver', 'fairway', 'irons', 'wedges']
  const tabs = cats
    .map((k, i) => {
      const labels: Record<CatKey, string> = {
        driver: 'Driver',
        fairway: 'Fairway',
        irons: 'Irons',
        wedges: 'Wedges',
      }
      return `<button type="button" class="cf-tab${i === 0 ? ' is-active' : ''}" data-cat="${k}">${labels[k]}</button>`
    })
    .join('')

  const datasets = cats
    .map((k, i) => {
      const rows = consoleRowHtml(CONSOLE_BY_CAT[k])
      const active = i === 0 ? ' is-active' : ''
      return `<div class="cf-dataset${active}" data-cat="${k}" role="tabpanel">
      <table class="cf-t">
        <thead><tr>
          <th scope="col">Head</th>
          <th scope="col">Ball speed</th>
          <th scope="col">Launch</th>
          <th scope="col">Spin</th>
          <th scope="col">Dispersion</th>
          <th scope="col">Carry</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`
    })
    .join('')

  return `<section data-section-theme="light" data-cf-variant="console" style="background:${RIVER_BG};color:${RIVER_FG};font-family:${RIVER_FONT};font-weight:300;-webkit-font-smoothing:antialiased;padding:64px 24px 64px;letter-spacing:-0.01em;">
  <style>
    html, body { background: ${RIVER_BG} !important; }
    [data-cf-variant="console"][data-section-theme] { background: ${RIVER_BG} !important; padding: 64px 24px !important; }
    [data-cf-variant="console"] .cf-wrap { max-width: 1080px; margin: 0 auto; }
    [data-cf-variant="console"] .cf-eyebrow { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: ${RIVER_FG_MUTED}; margin: 0 0 14px; }
    [data-cf-variant="console"] .cf-headline { margin: 0 0 10px; font-size: 36px; font-weight: 300; letter-spacing: -0.03em; line-height: 1.08; color: ${RIVER_FG}; }
    [data-cf-variant="console"] .cf-sub { margin: 0 0 28px; font-size: 15px; color: ${RIVER_FG_MUTED}; max-width: 560px; line-height: 1.55; }
    [data-cf-variant="console"] .cf-console {
      background: ${RIVER_DARK};
      color: ${RIVER_INK};
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(250,250,250,0.08);
    }
    [data-cf-variant="console"] .cf-console *:not(.cf-tab):not(.flag):not(.cf-pill-fit) { color: ${RIVER_INK}; }
    [data-cf-variant="console"] .cf-console-hd {
      padding: 22px 26px 18px;
      border-bottom: 1px solid rgba(250,250,250,0.1);
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px;
    }
    [data-cf-variant="console"] .cf-console-hd .cf-kicker { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(250,250,250,0.45); margin-bottom: 6px; }
    [data-cf-variant="console"] .cf-console-hd h3 { margin: 0; font-size: 22px; font-weight: 300; letter-spacing: -0.02em; }
    [data-cf-variant="console"] .cf-console-hd .cf-meta { font-size: 12px; color: rgba(250,250,250,0.5); }
    [data-cf-variant="console"] .cf-tabs {
      display: flex; flex-wrap: wrap; gap: 8px;
      padding: 14px 26px;
      border-bottom: 1px solid rgba(250,250,250,0.08);
      background: rgba(250,250,250,0.03);
    }
    [data-cf-variant="console"] .cf-tab {
      appearance: none; border: 1px solid rgba(250,250,250,0.2); background: transparent;
      color: rgba(250,250,250,0.65); font-family: inherit; font-size: 12px; font-weight: 300;
      letter-spacing: -0.005em; padding: 8px 16px; border-radius: 999px; cursor: pointer;
      transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
    }
    [data-cf-variant="console"] .cf-tab:hover { color: ${RIVER_INK}; border-color: rgba(250,250,250,0.35); }
    [data-cf-variant="console"] .cf-tab.is-active { background: ${RIVER_INK}; color: ${RIVER_DARK}; border-color: ${RIVER_INK}; }
    [data-cf-variant="console"] .cf-dataset { display: none; padding: 0; }
    [data-cf-variant="console"] .cf-dataset.is-active { display: block; }
    [data-cf-variant="console"] .cf-t { width: 100%; border-collapse: collapse; }
    [data-cf-variant="console"] .cf-t th {
      text-align: left; font-weight: 300; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
      color: rgba(250,250,250,0.45); padding: 14px 20px; border-bottom: 1px solid rgba(250,250,250,0.1);
    }
    [data-cf-variant="console"] .cf-t td { padding: 16px 20px; font-size: 14px; font-weight: 300; border-bottom: 1px solid rgba(250,250,250,0.06); vertical-align: middle; }
    [data-cf-variant="console"] .cf-t tbody tr:last-child td { border-bottom: none; }
    [data-cf-variant="console"] .cf-r--fitted { background: rgba(250,250,250,0.07); box-shadow: inset 0 0 0 1px rgba(250,250,250,0.12); }
    [data-cf-variant="console"] .cf-r-model { min-width: 168px; }
    [data-cf-variant="console"] .cf-r-model__n { display: block; font-family: ${RIVER_MONO}; font-size: 13px; letter-spacing: -0.02em; color: ${RIVER_INK}; }
    [data-cf-variant="console"] .cf-r-model__b { display: block; margin-top: 4px; font-size: 11px; color: rgba(250,250,250,0.5); }
    [data-cf-variant="console"] .cf-r-model .cf-pill-fit { display: inline-flex; margin-top: 10px; }
    [data-cf-variant="console"] .cf-m--opt { box-shadow: inset 0 -1px 0 0 rgba(250,250,250,0.85); }
    [data-cf-variant="console"] .cf-u { font-size: 11px; opacity: 0.55; margin-left: 2px; }
    [data-cf-variant="console"] .cf-pill-fit { display: inline-flex; margin-left: 10px; padding: 3px 8px; border-radius: 999px; font-size: 9px; letter-spacing: 0.14em; background: ${RIVER_BG}; color: ${RIVER_FG}; border: 1px solid ${RIVER_BORDER_STRONG}; vertical-align: middle; }
    [data-cf-variant="console"] .cf-strip {
      font-family: ${RIVER_MONO}; font-size: 11px; letter-spacing: 0.04em;
      padding: 14px 26px; border-top: 1px solid rgba(250,250,250,0.1);
      color: rgba(250,250,250,0.62); background: rgba(0,0,0,0.25);
    }
    [data-cf-variant="console"] .cf-foot { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 28px; }
    [data-cf-variant="console"] .cf-notes {
      border: 1px solid ${RIVER_BORDER}; border-radius: 12px; padding: 24px 26px; background: rgba(14,14,14,0.02);
    }
    [data-cf-variant="console"] .cf-notes h4 { margin: 0 0 12px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: ${RIVER_FG_MUTED}; font-weight: 300; }
    [data-cf-variant="console"] .cf-notes p { margin: 0; font-size: 14px; line-height: 1.6; color: ${RIVER_FG_MUTED}; }
    [data-cf-variant="console"] .cf-reco2 {
      border: 1px solid ${RIVER_BORDER}; border-radius: 12px; padding: 24px 26px; background: #FFFFFF;
    }
    [data-cf-variant="console"] .cf-reco2 h4 { margin: 0 0 8px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: ${RIVER_FG_FAINT}; font-weight: 300; }
    [data-cf-variant="console"] .cf-reco2 .cf-line { font-size: 17px; letter-spacing: -0.02em; color: ${RIVER_FG}; margin-bottom: 8px; }
    [data-cf-variant="console"] .cf-reco2 .cf-subline { font-size: 13px; color: ${RIVER_FG_MUTED}; line-height: 1.5; }
  </style>

  <div class="cf-wrap">
    <p class="cf-eyebrow">Instrument output</p>
    <h2 class="cf-headline">Club comparison — live matrix</h2>
    <p class="cf-sub">Switch categories to load the shot panel for each bag segment. Underlined cells mark optimal in-group for that metric.</p>

    <div class="cf-console">
      <div class="cf-console-hd">
        <div>
          <div class="cf-kicker">TrackMan · normalized</div>
          <h3>Telemetry / head matrix</h3>
        </div>
        <div class="cf-meta">Session 884-A · 11 May 2026</div>
      </div>
      <div class="cf-tabs" role="tablist">${tabs}</div>
      ${datasets}
      <div class="cf-strip">Sessions: 3 · Swing speed baseline: 105 mph · Avg carry gain: +12 yds</div>
    </div>

    <div class="cf-foot">
      <div class="cf-notes">
        <h4>Fitter notes</h4>
        <p>Driver prefers a firm-tip profile to hold face stability. Fairway and iron windows converge on lighter swing weights with standard-length builds. Wedge fit stays centered on grind + bounce for your shallow delivery.</p>
      </div>
      <div class="cf-reco2">
        <h4>Primary recommendation</h4>
        <div class="cf-line">TaylorMade Stealth 2 Plus · Ventus TR 6-X</div>
        <div class="cf-subline">Fairway: Ping G430 Max 15° · Irons: Titleist T200 · Wedges: Vokey SM10 56°</div>
      </div>
    </div>
  </div>

  <script>
    (function() {
      var root = document.querySelector('[data-cf-variant="console"]');
      if (!root) return;
      var tabs = root.querySelectorAll('.cf-tab');
      var sets = root.querySelectorAll('.cf-dataset');
      tabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
          var cat = tab.getAttribute('data-cat');
          tabs.forEach(function(t) { t.classList.toggle('is-active', t === tab); });
          sets.forEach(function(s) {
            s.classList.toggle('is-active', s.getAttribute('data-cat') === cat);
          });
        });
      });
    })();
  </script>
</section>`
}

function buildTelemetryStack(): string {
  // Show three driver heads with Paradym Triple Diamond (DRIVER_HEADS[2])
  // as the single fitted pick — matches the recommendation surfaced in
  // Variants A and B so the demo reads as one consistent fitting story.
  const three = [
    { ...DRIVER_HEADS[0], fitted: false },
    { ...DRIVER_HEADS[1], fitted: false },
    { ...DRIVER_HEADS[2], fitted: true },
  ]
  const cards = three
    .map((c) => {
      const isFit = c.fitted
      const cardCls = isFit ? 'cf-card cf-card--fit' : 'cf-card'
      const badge = isFit ? '<span class="flag cf-badge">Fitted</span>' : ''
      const metrics = `
      <div class="cf-st"><span class="cf-st__l">Ball speed</span><span class="cf-st__v">${c.ballSpeed} mph</span></div>
      <div class="cf-st"><span class="cf-st__l">Launch</span><span class="cf-st__v">${c.launch}</span></div>
      <div class="cf-st"><span class="cf-st__l">Spin</span><span class="cf-st__v">${c.spin} rpm</span></div>
      <div class="cf-st"><span class="cf-st__l">Dispersion</span><span class="cf-st__v">${c.dispersion}</span></div>
      <div class="cf-st"><span class="cf-st__l">Carry</span><span class="cf-st__v">${c.carry}</span></div>
    `
      return `<article class="${cardCls}">
      ${badge}
      <h3 class="cf-c-head">${c.model}</h3>
      <p class="cf-c-brand">${c.brand}</p>
      <div class="cf-metrics">${metrics}</div>
    </article>`
    })
    .join('')

  return `<section data-section-theme="light" data-cf-variant="stack" style="background:${RIVER_BG};color:${RIVER_FG};font-family:${RIVER_FONT};font-weight:300;-webkit-font-smoothing:antialiased;padding:64px 24px 64px;letter-spacing:-0.01em;">
  <style>
    html, body { background: ${RIVER_BG} !important; }
    [data-cf-variant="stack"][data-section-theme] { background: ${RIVER_BG} !important; padding: 64px 24px !important; }
    [data-cf-variant="stack"] .cf-wrap { max-width: 1100px; margin: 0 auto; }
    [data-cf-variant="stack"] .cf-top { margin-bottom: 32px; }
    [data-cf-variant="stack"] .cf-k { font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: ${RIVER_FG_MUTED}; margin-bottom: 10px; }
    [data-cf-variant="stack"] .cf-h { margin: 0; font-size: 40px; font-weight: 300; letter-spacing: -0.03em; line-height: 1.05; }
    [data-cf-variant="stack"] .cf-s { margin: 10px 0 0; font-size: 15px; color: ${RIVER_FG_MUTED}; max-width: 520px; }
    [data-cf-variant="stack"] .cf-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
    [data-cf-variant="stack"] .cf-card {
      position: relative;
      border: 1px solid ${RIVER_BORDER}; border-radius: 12px; padding: 26px 22px 24px;
      background: rgba(255,255,255,0.65);
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
    }
    [data-cf-variant="stack"] .cf-card:hover { transform: translateY(-6px); box-shadow: 0 20px 40px -24px rgba(14,14,14,0.2); }
    [data-cf-variant="stack"] .cf-card--fit {
      background: ${RIVER_DARK}; border-color: ${RIVER_DARK};
    }
    [data-cf-variant="stack"] .cf-card--fit *:not(.flag):not(.cf-badge) { color: ${RIVER_INK}; }
    [data-cf-variant="stack"] .cf-badge {
      position: absolute; top: 18px; right: 18px;
      padding: 5px 10px; border-radius: 999px; font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase;
      background: ${RIVER_INK}; color: ${RIVER_DARK}; border: 1px solid ${RIVER_INK};
    }
    [data-cf-variant="stack"] .cf-c-head { margin: 0; font-size: 26px; font-weight: 300; letter-spacing: -0.025em; line-height: 1.1; }
    [data-cf-variant="stack"] .cf-c-brand { margin: 8px 0 22px; font-size: 13px; color: ${RIVER_FG_MUTED}; }
    [data-cf-variant="stack"] .cf-card--fit .cf-c-brand { color: rgba(250,250,250,0.55); }
    [data-cf-variant="stack"] .cf-metrics { display: flex; flex-direction: column; gap: 16px; }
    [data-cf-variant="stack"] .cf-st { display: flex; flex-direction: column; gap: 4px; }
    [data-cf-variant="stack"] .cf-st__l { font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: ${RIVER_FG_FAINT}; }
    [data-cf-variant="stack"] .cf-card--fit .cf-st__l { color: rgba(250,250,250,0.45); }
    [data-cf-variant="stack"] .cf-st__v { font-size: 26px; font-weight: 300; letter-spacing: -0.03em; }
    [data-cf-variant="stack"] .cf-bar { margin-top: 32px; padding-top: 24px; border-top: 1px solid ${RIVER_BORDER}; display: flex; flex-wrap: wrap; align-items: center; gap: 20px 32px; justify-content: space-between; }
    [data-cf-variant="stack"] .cf-bar__thesis { flex: 1 1 320px; font-size: 14px; line-height: 1.65; color: ${RIVER_FG_MUTED}; max-width: 540px; }
    [data-cf-variant="stack"] .cf-bar__stats { flex: 1 1 280px; font-size: 13px; color: ${RIVER_FG}; letter-spacing: -0.015em; text-align: right; }
    [data-cf-variant="stack"] .cf-bar__stats span { opacity: 0.35; padding: 0 10px; }
  </style>
  <div class="cf-wrap">
    <header class="cf-top">
      <p class="cf-k">Session · 11 May 2026</p>
      <h2 class="cf-h">Driver fitting metrics</h2>
      <p class="cf-s">Side-by-side read on three heads from today’s matrix. Tap into any card for build notes in the lab.</p>
    </header>
    <div class="cf-cards">${cards}</div>
    <div class="cf-bar">
      <p class="cf-bar__thesis"><strong style="color:${RIVER_FG};font-weight:400">Fitter thesis.</strong> The Paradym Triple Diamond holds the tightest dispersion window without giving up ball speed — center-face stability through your heel-side miss is the win we were after.</p>
      <div class="cf-bar__stats">Avg ball speed 162 mph <span>·</span> Carry +5 yds <span>·</span> Dispersion −35%</div>
    </div>
  </div>
</section>`
}

// ── Build the Club Fitting comparison-chart variants ────────────────────────
//
// Positions 0–2 align with `DEFAULT_POSITIONS` and `IdeaCarousel`, which
// renders slots for `position === 0 | 1 | 2` (not 1-based).

function buildClubFittingComparisonIdeas(): IdeaItem[] {
  return [
    {
      id: 'demo-cf-comparison-1',
      position: 0,
      title: 'Editorial spec sheet',
      description: 'Quiet magazine-style driver matrix on the cream canvas — hairlines, primary column, fitter thesis + recommendation.',
      htmlContent: buildEditorialDriverSheet(),
      category: 'comparison',
    },
    {
      id: 'demo-cf-comparison-2',
      position: 1,
      title: 'Interactive fit console',
      description: 'Dark instrument console with working category tabs swapping launch-monitor tables plus fitter notes.',
      htmlContent: buildFitConsole(),
      category: 'comparison',
    },
    {
      id: 'demo-cf-comparison-3',
      position: 2,
      title: 'Telemetry card stack',
      description: 'Three horizontal club cards with bold metric stacks; fitted variant lifts on hover.',
      htmlContent: buildTelemetryStack(),
      category: 'comparison',
    },
  ]
}

// ── Public registry ─────────────────────────────────────────────────────────

const COMPARISON_KEYWORDS = ['comparison chart', 'comparison', 'compare']
const HOME_KEYWORDS = ['value props', 'value-props', 'value prop']
const PROGRAMS_KEYWORDS = ['filter', 'filters']

export const DEMO_SCRIPTS: DemoScript[] = [
  {
    // River Club Fitting PDP — "comparison chart" trigger.
    // Routed by activePageId === 'river-pdp'; the page-level PDP slug
    // (loadRiverPdpSlug, default 'club-fitting') is the only PDP wired
    // today, so the page id alone is sufficient.
    match: (activePageId, prompt) => {
      if (activePageId !== 'river-pdp') return false
      return COMPARISON_KEYWORDS.some((kw) => prompt.includes(kw))
    },
    ideas: buildClubFittingComparisonIdeas(),
  },
  {
    // River homepage — hero / value-props area. Phase 1.5 stub: real
    // ideas pending capture via React DevTools per the plan's authoring
    // shortcut (run one real generation, copy IdeaItem[] from setIdeas,
    // paste here, replace this stub with a build fn like
    // buildClubFittingComparisonIdeas above).
    match: (activePageId, prompt) => {
      if (activePageId !== 'river') return false
      return HOME_KEYWORDS.some((kw) => prompt.includes(kw))
    },
    ideas: [],
  },
  {
    // River Programs page — filters area. Phase 1.5 stub: real ideas
    // pending capture via React DevTools per the plan's authoring
    // shortcut.
    match: (activePageId, prompt) => {
      if (activePageId !== 'river-programs') return false
      return PROGRAMS_KEYWORDS.some((kw) => prompt.includes(kw))
    },
    ideas: [],
  },
]

/**
 * Lookup helper used by `useIdeaGeneration.generate`. Returns the
 * canned ideas to stream when the (activePageId, prompt) pair matches a
 * demo script with non-empty `ideas`, or `null` to fall through to the
 * real LLM call. Scripts with `ideas: []` are treated as not-matched so
 * stubs don't accidentally short-circuit the live pipeline.
 */
export function findDemoIdeasForPrompt(
  activePageId: SitePageId,
  prompt: string,
): IdeaItem[] | null {
  const p = prompt.trim().toLowerCase()
  if (!activePageId || !p) return null
  for (const script of DEMO_SCRIPTS) {
    if (script.ideas.length === 0) continue
    if (script.match(activePageId, p)) {
      // Return fresh copies so downstream mutations (e.g. position
      // tagging in the pipeline) never leak across invocations.
      return script.ideas.map((idea) => ({ ...idea }))
    }
  }
  return null
}

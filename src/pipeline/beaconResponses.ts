// Beacon chat-response stub.
//
// Phase 1.4 ships a tiny keyword-keyed lookup per active page so the
// canned scripts feel page-aware without any LLM round-trip. Phase 1.5
// will replace this with real demo overrides keyed off intent — see the
// plan's Phase 1.5 section. For now: a small mapping with a generic
// fallback, deterministic given (prompt, pageId).

import type { SitePageId } from '../utils/sitePages'

export interface BeaconResponse {
  responseText: string
}

type Script = { matches: readonly string[]; responseText: string }

const SHARED: Script[] = [
  {
    matches: ['testimonial', 'review', 'quote'],
    responseText:
      "Got it — a testimonial section will help build trust. Would you like to add it with Fluid Engine for a hand-laid grid, or generate it with custom code?",
  },
  {
    matches: ['hero', 'banner', 'header'],
    responseText:
      "A new hero section it is. I can place it at the top of the active layout. Would you like a Fluid Engine block or a custom-coded variant?",
  },
  {
    matches: ['faq', 'question'],
    responseText:
      "FAQ-style sections work well as either a stacked grid or a custom interactive component. Which would you prefer?",
  },
  {
    matches: ['cta', 'call to action', 'banner'],
    responseText:
      "I'll add a CTA banner section. Want me to use Fluid Engine for a layout-driven block, or generate it as custom code?",
  },
]

const PAGE_SCRIPTS: Partial<Record<SitePageId, Script[]>> = {
  river: [
    {
      matches: ['lesson', 'class', 'program'],
      responseText:
        "I can add a Programs grid here. Would you like Fluid Engine to lay it out, or custom code so we can wire interactions?",
    },
    {
      matches: ['instructor', 'founder', 'team'],
      responseText:
        "An instructor-spotlight section sounds great. Pick Fluid Engine for a static layout or Custom Code for a richer story block.",
    },
  ],
  'river-pdp': [
    {
      matches: ['add to cart', 'cart', 'buy'],
      responseText:
        "A purchase callout would fit well on this PDP. Want a Fluid Engine layout, or should I generate it as custom code?",
    },
    {
      matches: ['spec', 'detail', 'fitting'],
      responseText:
        "I can add a product-details section under the hero. Fluid Engine for a structured grid, or custom code for richer markup?",
    },
  ],
  'river-programs': [
    {
      matches: ['filter', 'sort'],
      responseText:
        "A filter strip on the Programs list works two ways: Fluid Engine for a quick-drop block, or custom code so we can wire real filtering.",
    },
  ],
  raquel: [
    {
      matches: ['portfolio', 'gallery', 'work'],
      responseText:
        "I'll add a portfolio block. Pick Fluid Engine for a hand-laid grid or Custom Code for a generated section.",
    },
  ],
}

const GENERIC: BeaconResponse = {
  responseText:
    "Got it — I'll help you with that. Where would you like to add the new section?",
}

export function evaluateBeaconResponse(
  prompt: string,
  activePageId: SitePageId,
): BeaconResponse {
  const lower = prompt.toLowerCase()
  const pageScripts = PAGE_SCRIPTS[activePageId] ?? []
  const all = [...pageScripts, ...SHARED]
  for (const script of all) {
    if (script.matches.some((m) => lower.includes(m))) {
      return { responseText: script.responseText }
    }
  }
  return GENERIC
}

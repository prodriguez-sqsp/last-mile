/**
 * Canonicalize image URLs in raw HTML.
 *
 * The LLM generates section HTML with `/images/public/...` paths to
 * reference assets under the dev server's /public directory. Those paths
 * resolve correctly in the parent document (where the app is served), but
 * inside a srcdoc iframe the base URL is `about:srcdoc`, so relative paths
 * become `about:srcdoc/images/public/...` → 404.
 *
 * This helper rewrites the `/images/public/` prefix to the absolute
 * `${origin}` form so the URL works in any context — parent doc, srcdoc
 * iframe, or re-extraction via DOMParser.
 *
 * Idempotency: already-absolute URLs don't match the regex and are left
 * alone. Safe to call at any number of boundaries; double-canonicalization
 * is a no-op.
 *
 * Call it at ingest time (when HTML first enters app state) so that
 * stored HTML and iframe-rendered HTML share the same URL form — that
 * way extractors reading from stored HTML produce strings that match what
 * the iframe DOM already has, eliminating the "stale schemaValues
 * clobbering live DOM" bug.
 */
export function canonicalizeImageUrls(html: string, origin?: string): string {
  const base = origin ?? (typeof window !== 'undefined' ? window.location.origin : '')
  if (!base) return html
  return html
    .replace(/\/images\/public\/assets\//g, base + '/assets/')
    .replace(/\/images\/public\//g, base + '/')
}

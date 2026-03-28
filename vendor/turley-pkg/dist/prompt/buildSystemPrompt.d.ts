/**
 * Build the full system prompt for idea generation.
 *
 * This is a pure function with zero external dependencies.
 * All brand personality comes from siteContext + cssVars + imageCatalog.
 */
export declare function buildSystemPrompt(siteContext: string, cssVars: Record<string, string>, imageCatalog: string): string;

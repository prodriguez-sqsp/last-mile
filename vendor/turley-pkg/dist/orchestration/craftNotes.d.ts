import type { SiteContext } from '../types';
/**
 * Build a fetch-ready request for crafting notes (Haiku, fast).
 * The consumer executes the fetch and parses the JSON array from `content[0].text`.
 */
export declare function buildCraftNotesRequest(params: {
    prompt: string;
    siteContext: SiteContext;
    apiKey: string;
    model?: string;
}): {
    url: string;
    init: RequestInit;
};

import type { SiteContext } from '../types';
/**
 * Build a fetch-ready request for a prompt suggestion (Haiku, fast).
 * The consumer executes the fetch and extracts `content[0].text`.
 */
export declare function buildSuggestPromptRequest(params: {
    siteContext: SiteContext;
    sectionIndex: number;
    apiKey: string;
    model?: string;
}): {
    url: string;
    init: RequestInit;
};

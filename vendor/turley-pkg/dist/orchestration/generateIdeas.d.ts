import type { GenerationConfig, PreparedRequest } from '../types';
/**
 * Build fetch-ready request configs for parallel idea generation.
 *
 * Returns an array of PreparedRequest objects — one per position.
 * The consumer controls when/where to execute these (Cloudflare Worker, Node, etc.).
 *
 * Position 0 has delayMs=0 (fires immediately to warm the prompt cache).
 * Positions 1-5 have delayMs=staggerDelayMs (hit the warm cache).
 */
export declare function buildGenerateIdeaRequests(params: {
    prompt: string;
    systemPrompt: string;
    apiKey: string;
    config?: Partial<GenerationConfig>;
    weatherContext?: string;
    dateContext?: string;
}): PreparedRequest[];

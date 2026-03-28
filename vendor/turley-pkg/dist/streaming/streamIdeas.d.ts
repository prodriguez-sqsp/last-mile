import type { IdeaItem, StreamHandle } from '../types';
/**
 * Stream ideas from an SSE endpoint as they're generated.
 * Calls onIdea() for each complete or partial idea received.
 * Returns a handle with cancel() to abort the stream.
 *
 * @param endpoint - The URL to POST to (e.g. '/api/generate-ideas' or a full URL)
 * @param params - Request body parameters
 * @param onIdea - Called for each idea (complete or partial)
 * @param onDone - Called when the stream ends
 * @param onError - Called on error
 * @param buildHeaders - Optional function to build request headers (e.g. add API key)
 */
export declare function streamIdeas(endpoint: string, params: {
    prompt: string;
    siteId: string;
    lat?: number;
    lon?: number;
    [key: string]: unknown;
}, onIdea: (idea: IdeaItem) => void, onDone: () => void, onError: (err: Error) => void, buildHeaders?: () => Record<string, string>): StreamHandle;

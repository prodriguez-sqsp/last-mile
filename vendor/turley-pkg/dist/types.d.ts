/** Site context data needed to build system prompts. */
export interface SiteContext {
    llmContext: string;
    cssVariables: Record<string, string>;
    imageDescriptions: Record<string, string>;
}
/** A single generated idea (or partial idea during streaming). */
export interface IdeaItem {
    id?: string;
    title?: string;
    description?: string;
    position?: number;
    htmlContent?: string;
    category?: string;
    _partial?: boolean;
}
/** Configuration for a single position in the idea spectrum. */
export interface PositionConfig {
    position: number;
    label: string;
    maxTokens: number;
}
/** Configuration for the idea generation pipeline. */
export interface GenerationConfig {
    model: string;
    positions: PositionConfig[];
    staggerDelayMs: number;
    timeoutMs: number;
}
/** A prepared fetch request ready for execution. */
export interface PreparedRequest {
    url: string;
    init: RequestInit;
    delayMs: number;
    position: number;
}
/** Handle to cancel an in-flight stream. */
export interface StreamHandle {
    cancel: () => void;
}
/** Default position configurations for the 6-idea spectrum. */
export declare const DEFAULT_POSITIONS: PositionConfig[];
/** Default generation configuration. */
export declare const DEFAULT_CONFIG: GenerationConfig;

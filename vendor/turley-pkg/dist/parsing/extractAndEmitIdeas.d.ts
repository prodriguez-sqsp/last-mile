/**
 * Extract complete JSON objects from a streaming JSON array.
 * Uses brace-counting with string awareness to detect object boundaries.
 * Also emits partial ideas during streaming for progressive UI updates.
 */
export declare function extractAndEmitIdeas(text: string, startFrom: number, onIdea: (idea: Record<string, unknown>, endPos: number) => void): void;

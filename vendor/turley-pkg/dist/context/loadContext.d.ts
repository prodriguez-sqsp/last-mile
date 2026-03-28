import type { SiteContext } from '../types';
/**
 * Load a turley context file and return a SiteContext.
 * Strips the _meta field if present.
 *
 * Node-only (uses fs.readFileSync).
 * For browser usage, import the JSON file directly:
 *   import context from './turley.context.json'
 */
export declare function loadContext(filePath?: string): SiteContext;

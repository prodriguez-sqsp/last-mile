import type { SiteContext } from '../types';
import type { ScanResult } from './scan';
export declare function generateContext(scan: ScanResult, apiKey: string): Promise<SiteContext & {
    _meta: Record<string, string>;
}>;

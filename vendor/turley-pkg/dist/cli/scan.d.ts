export interface ScanResult {
    projectName: string;
    projectDescription: string;
    cssVariables: Record<string, string>;
    markdownContent: string[];
    imageFiles: string[];
    rawThemeCode: string;
    detectedFramework: string;
    themeSourceFiles: string[];
    siteContent: string;
}
export declare function scanProject(projectDir: string): ScanResult;

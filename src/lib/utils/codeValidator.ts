/**
 * CODE VALIDATOR - CONSTITUTIONAL ENFORCEMENT
 * 
 * Validates generated module code against G.O.D. Protocol requirements.
 */

export interface ValidationResult {
  valid: boolean;
  violations: string[];
  warnings: string[];
  moduleName?: string;
}

/**
 * Validate module code for constitutional compliance
 */
export function validateModuleCode(code: string): ValidationResult {
  const violations: string[] = [];
  const warnings: string[] = [];
  
  // Check for required patterns
  const hasModulePage = /import.*ModulePage.*from|from.*ModulePage/.test(code);
  const hasModuleCard = /import.*ModuleCard.*from|from.*ModuleCard/.test(code);
  const hasBackButton = /import.*BackButton.*from|from.*BackButton/.test(code);
  const hasUseGossip = /import.*useGossip.*from|from.*useGossip/.test(code);
  const hasDefaultExport = /export\s+default\s+function/.test(code);
  
  // Check for violations
  const hasFetch = /fetch\s*\(/.test(code);
  const hasAxios = /import.*axios|from\s+['"]axios['"]/.test(code);
  const hasExternalAPI = /https?:\/\/(?!localhost|127\.0\.0\.1)/.test(code);
  const hasArbitraryZIndex = /z-\[?\d+\]?/.test(code) && !/z-(canvas|page|module|card|text|button|input|navigation|link|form|tooltip|dropdown|popover|context-menu|backdrop|dialog|confirmation|alert|notification|emergency|error|system-alert)/.test(code);
  
  // Extract module name
  const moduleNameMatch = code.match(/export\s+default\s+function\s+(\w+)/);
  const moduleName = moduleNameMatch ? moduleNameMatch[1] : undefined;
  
  // Check for required patterns (violations if missing)
  if (!hasModulePage) {
    violations.push('Missing ModulePage import and usage');
  }
  if (!hasModuleCard) {
    violations.push('Missing ModuleCard import and usage');
  }
  if (!hasBackButton) {
    violations.push('Missing BackButton import and usage');
  }
  if (!hasUseGossip) {
    violations.push('Missing useGossip hook import and usage');
  }
  if (!hasDefaultExport) {
    violations.push('Missing default export function');
  }
  
  // Check for forbidden patterns (violations)
  if (hasFetch) {
    violations.push('Forbidden: fetch() calls detected. Use gossip protocol instead.');
  }
  if (hasAxios) {
    violations.push('Forbidden: axios import detected. Use gossip protocol instead.');
  }
  if (hasExternalAPI) {
    violations.push('Forbidden: External API URLs detected. Use gossip protocol instead.');
  }
  if (hasArbitraryZIndex) {
    warnings.push('Arbitrary z-index values detected. Use semantic z-index classes (z-navigation, z-dialog, etc.)');
  }
  
  // Check for suspicious patterns (warnings)
  if (/localStorage\.setItem.*private|localStorage\.setItem.*key|localStorage\.setItem.*secret/.test(code)) {
    warnings.push('Suspicious: localStorage usage for sensitive data. Consider secure storage.');
  }
  
  if (!moduleName) {
    warnings.push('Could not extract module name from default export');
  }
  
  // Check TypeScript syntax (basic)
  if (!code.includes("'use client'") && !code.includes('"use client"')) {
    warnings.push('Missing "use client" directive (required for Next.js client components)');
  }
  
  const valid = violations.length === 0;
  
  return {
    valid,
    violations,
    warnings,
    moduleName: moduleName?.replace(/Page$/, '') || 'UnknownModule',
  };
}

/**
 * Extract module name from code
 */
export function extractModuleName(code: string): string | null {
  const match = code.match(/export\s+default\s+function\s+(\w+)/);
  if (match) {
    return match[1].replace(/Page$/, '');
  }
  return null;
}

/**
 * Generate route path from module name
 */
export function generateModuleRoute(moduleName: string): string {
  // Convert PascalCase to kebab-case
  const kebab = moduleName
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();
  return `/modules/${kebab}`;
}






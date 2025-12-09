/**
 * THEME UTILITIES
 * 
 * Helper functions for accessing theme values,
 * especially for Three.js and dynamic contexts.
 */

import { GOD_THEME, COLORS } from './tokens';

/**
 * Get a CSS variable value from the DOM.
 * Useful for Three.js materials that need to read theme colors.
 */
export function getCSSVar(name: string): string {
  if (typeof window === 'undefined') return '';
  return getComputedStyle(document.documentElement)
    .getPropertyValue(`--${name}`)
    .trim();
}

/**
 * Get a color from the theme.
 * Falls back to token value if CSS variable not available.
 */
export function getThemeColor(key: keyof typeof COLORS): string {
  if (typeof window === 'undefined') return COLORS[key];
  
  // Try CSS variable first
  const cssVar = getCSSVar(`color-${key}`);
  if (cssVar) return cssVar;
  
  // Fallback to token
  return COLORS[key];
}

/**
 * Get primary color - convenience for Three.js materials
 */
export function getPrimaryColor(): string {
  return getThemeColor('primary');
}

/**
 * Get secondary color
 */
export function getSecondaryColor(): string {
  return getThemeColor('secondary');
}

/**
 * Get alert color
 */
export function getAlertColor(): string {
  return getThemeColor('alert');
}

/**
 * Get success color
 */
export function getSuccessColor(): string {
  return getThemeColor('success');
}

/**
 * Get warning color
 */
export function getWarningColor(): string {
  return getThemeColor('warning');
}

/**
 * Convert camelCase to kebab-case
 */
function toKebabCase(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * Generate CSS variable definitions from tokens.
 * Used by ThemeEngine to inject variables.
 */
export function generateCSSVariables(): Record<string, string> {
  const variables: Record<string, string> = {};
  
  // Colors
  Object.entries(GOD_THEME.colors).forEach(([key, value]) => {
    variables[`--color-${toKebabCase(key)}`] = value;
  });
  
  // Spacing
  Object.entries(GOD_THEME.spacing).forEach(([key, value]) => {
    variables[`--spacing-${key}`] = value;
  });
  
  // Radius
  Object.entries(GOD_THEME.radius).forEach(([key, value]) => {
    variables[`--radius-${key}`] = value;
  });
  
  // Shadows
  Object.entries(GOD_THEME.shadows).forEach(([key, value]) => {
    variables[`--shadow-${toKebabCase(key)}`] = value;
  });
  
  // Transitions
  Object.entries(GOD_THEME.transition).forEach(([key, value]) => {
    variables[`--transition-${key}`] = value;
  });
  
  return variables;
}

/**
 * Get accent classes for a given accent color
 */
export function getAccentClasses(accent: 'primary' | 'secondary' | 'alert' | 'success' | 'warning'): string {
  const classes = {
    primary: 'text-primary border-primary/50 shadow-glow-primary',
    secondary: 'text-secondary border-secondary/50 shadow-glow-secondary',
    alert: 'text-alert border-alert/50 shadow-glow-alert',
    success: 'text-success border-success/50 shadow-glow-success',
    warning: 'text-warning border-warning/50 shadow-glow-warning',
  };
  return classes[accent];
}





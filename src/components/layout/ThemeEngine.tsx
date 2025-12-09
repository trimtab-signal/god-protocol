'use client';

import { useEffect } from 'react';
import { GOD_THEME } from '@/lib/theme/tokens';

/**
 * THEME ENGINE - The Visual DNA Injector
 * 
 * Injects all theme tokens as CSS variables into :root.
 * This allows:
 * - Tailwind classes to reference tokens
 * - Three.js materials to read values via getComputedStyle
 * - Framer Motion to animate with theme values
 * - CSS-in-JS to stay synchronized
 * 
 * "Consistency is Calm."
 */

function toKebabCase(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function ThemeEngine({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    
    // INJECT DNA INTO CSS VARIABLES
    // This allows Three.js, Framer Motion, and CSS modules to stay synced
    
    // Colors
    Object.entries(GOD_THEME.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${toKebabCase(key)}`, value);
    });
    
    // Spacing
    Object.entries(GOD_THEME.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });
    
    // Radius
    Object.entries(GOD_THEME.radius).forEach(([key, value]) => {
      root.style.setProperty(`--radius-${key}`, value);
    });
    
    // Shadows
    Object.entries(GOD_THEME.shadows).forEach(([key, value]) => {
      root.style.setProperty(`--shadow-${toKebabCase(key)}`, value);
    });
    
    // Transition
    Object.entries(GOD_THEME.transition).forEach(([key, value]) => {
      root.style.setProperty(`--transition-${key}`, value);
    });
    
    // Z-Index
    Object.entries(GOD_THEME.zIndex).forEach(([key, value]) => {
      root.style.setProperty(`--z-${key}`, String(value));
    });
    
    // FORCE DARK MODE (Constitutional Requirement)
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
    
    console.log('✅ Theme Engine initialized - DNA injected');
  }, []);
  
  return <>{children}</>;
}





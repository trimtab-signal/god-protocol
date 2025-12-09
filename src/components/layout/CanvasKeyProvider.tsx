'use client';

import { createContext, useState, useEffect, useRef, ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export const CanvasKeyContext = createContext(0);

interface CanvasKeyProviderProps {
  children: ReactNode;
}

/**
 * ROUTES THAT REQUIRE CANVAS RESET
 * 
 * These routes have fundamentally different 3D scenes.
 * Navigating TO or FROM these requires a fresh WebGL context.
 * 
 * NOTE: Genesis flow uses the SAME starfield background,
 * so we do NOT reset the canvas during onboarding.
 */
const RESET_ROUTES: string[] = [
  // '/genesis' - REMOVED: Genesis uses same canvas/starfield
  // '/onboarding' - REMOVED: Uses same canvas
];

/**
 * Check if a route requires canvas reset
 */
function requiresReset(path: string): boolean {
  return RESET_ROUTES.some(route => path.startsWith(route));
}

/**
 * CANVAS KEY PROVIDER - SMART RESET PROTOCOL
 * 
 * Only forces Canvas remount when transitioning between
 * fundamentally different scenes (e.g., Genesis ↔ Tetrahedron).
 * 
 * Normal navigation within the app does NOT reset the canvas,
 * allowing for smooth transitions and persistent 3D state.
 */
export function CanvasKeyProvider({ children }: CanvasKeyProviderProps) {
  const [key, setKey] = useState(0);
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    const prevPath = prevPathRef.current;
    const currentPath = pathname;
    
    // Update ref for next comparison
    prevPathRef.current = currentPath;
    
    // Only reset if transitioning to/from reset-required routes
    const prevNeedsReset = requiresReset(prevPath);
    const currentNeedsReset = requiresReset(currentPath);
    
    // Reset only if crossing the boundary
    if (prevNeedsReset !== currentNeedsReset) {
      const timer = setTimeout(() => {
        setKey(prev => {
          const newKey = prev + 1;
          console.log(`[Canvas Reset] Scene transition: ${prevPath} → ${currentPath}. Key: ${newKey}`);
          return newKey;
        });
      }, 50);
      
      return () => clearTimeout(timer);
    }
    
    // Log but don't reset for normal navigation
    console.log(`[Canvas] Navigation: ${prevPath} → ${currentPath} (no reset)`);
  }, [pathname]);

  return (
    <CanvasKeyContext.Provider value={key}>
      {children}
    </CanvasKeyContext.Provider>
  );
}

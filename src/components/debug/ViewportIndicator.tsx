'use client';

import { useState, useEffect } from 'react';
import { useViewport } from '@/lib/hooks/useViewport';
import GOD_CONFIG from '@/god.config';

/**
 * VIEWPORT INDICATOR - DEVELOPMENT ONLY
 * 
 * Shows current viewport size and breakpoint.
 * Only visible in dev mode.
 */
export function ViewportIndicator() {
  const [mounted, setMounted] = useState(false);
  const viewport = useViewport();
  
  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Only show in dev mode
  if (!GOD_CONFIG.developer?.devMode) {
    return null;
  }

  // Use default values until mounted to match SSR
  const effectiveViewport = mounted ? viewport : {
    width: 1920,
    height: 1080,
    isSmall: false,
    isMedium: false,
    isLarge: true,
    breakpoint: 'large' as const,
  };

  const breakpointColor = effectiveViewport.isSmall 
    ? 'text-red-400' 
    : effectiveViewport.isMedium 
    ? 'text-yellow-400' 
    : 'text-green-400';

  return (
    <div className="fixed bottom-2 right-2 z-notification px-3 py-2 bg-black/80 border border-cyan-500/30 rounded text-xs font-mono">
      <div className="text-cyan-400 mb-1">Viewport:</div>
      <div className="space-y-1">
        <div>
          <span className="text-gray-500">Size: </span>
          <span className="text-cyan-400">{effectiveViewport.width} × {effectiveViewport.height}</span>
        </div>
        <div>
          <span className="text-gray-500">Breakpoint: </span>
          <span className={breakpointColor}>
            {effectiveViewport.breakpoint.toUpperCase()}
          </span>
        </div>
        <div className="text-gray-500 text-[10px]">
          {effectiveViewport.isSmall && 'Small (<700px)'}
          {effectiveViewport.isMedium && 'Medium (700-900px)'}
          {effectiveViewport.isLarge && 'Large (≥900px)'}
        </div>
      </div>
    </div>
  );
}






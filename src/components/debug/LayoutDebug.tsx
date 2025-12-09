'use client';

import { useState, useEffect } from 'react';
import { useViewport } from '@/lib/hooks/useViewport';
import { calculateLayout } from '@/lib/utils/layoutCalculator';
import GOD_CONFIG from '@/god.config';

/**
 * LAYOUT DEBUG - DEVELOPMENT ONLY
 * 
 * Shows current layout metrics and calculations.
 * Only visible in dev mode.
 */
export function LayoutDebug() {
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

  // Use default values until mounted
  const layout = mounted ? viewport.layout : calculateLayout(1920, 1080);

  return (
    <div className="fixed bottom-2 left-2 z-notification px-3 py-2 bg-black/90 border border-cyan-500/30 rounded text-xs font-mono max-w-xs">
      <div className="text-cyan-400 mb-2 font-bold">Layout Metrics:</div>
      <div className="space-y-1 text-[10px]">
        <div>
          <span className="text-gray-500">Card: </span>
          <span className="text-cyan-400">
            {Math.round(layout.cardWidth)}×{Math.round(layout.cardHeight)}px
          </span>
        </div>
        <div>
          <span className="text-gray-500">Gap: </span>
          <span className="text-cyan-400">{Math.round(layout.cardGap)}px</span>
        </div>
        <div>
          <span className="text-gray-500">Available: </span>
          <span className="text-cyan-400">
            {Math.round(layout.availableWidth)}×{Math.round(layout.availableHeight)}px
          </span>
        </div>
        <div>
          <span className="text-gray-500">Grid: </span>
          <span className="text-cyan-400">
            {layout.gridCols}×{layout.gridRows}
          </span>
        </div>
        <div>
          <span className="text-gray-500">Tetra Scale: </span>
          <span className="text-cyan-400">{layout.tetrahedronScale.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-gray-500">Text: </span>
          <span className="text-cyan-400">{layout.cardTitleSize}</span>
        </div>
      </div>
    </div>
  );
}






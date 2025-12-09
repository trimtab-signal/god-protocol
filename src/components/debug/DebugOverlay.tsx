'use client';

import { useState, useEffect, useRef } from 'react';
import { useViewport } from '@/lib/hooks/useViewport';
import { calculateLayout } from '@/lib/utils/layoutCalculator';
import GOD_CONFIG from '@/god.config';

/**
 * DEBUG OVERLAY - MINIMAL AND UNOBTRUSIVE
 * 
 * Single button that shows viewport info.
 * Expands on click to show full layout metrics.
 * Only visible in dev mode.
 */
export function DebugOverlay() {
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const viewport = useViewport();
  
  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Close on click outside
  useEffect(() => {
    if (!expanded) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      if (overlayRef.current && !overlayRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [expanded]);
  
  // Only show in dev mode
  if (!GOD_CONFIG.developer?.devMode) {
    return null;
  }

  // Use default values until mounted
  const effectiveViewport = mounted ? viewport : {
    width: 1920,
    height: 1080,
    isSmall: false,
    isMedium: false,
    isLarge: true,
    breakpoint: 'large' as const,
    layout: calculateLayout(1920, 1080),
  };
  
  const layout = effectiveViewport.layout;
  const breakpointColor = effectiveViewport.isSmall 
    ? 'text-red-400' 
    : effectiveViewport.isMedium 
    ? 'text-yellow-400' 
    : 'text-green-400';

  // Collapsed: Minimal button
  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="fixed bottom-2 right-2 z-notification px-2 py-1 bg-black/60 hover:bg-black/80 border border-cyan-500/30 rounded text-[10px] font-mono text-cyan-400/80 hover:text-cyan-400 transition-all backdrop-blur-sm"
        title="Click to expand debug info"
      >
        {effectiveViewport.width}×{effectiveViewport.height} · {effectiveViewport.breakpoint.toUpperCase().charAt(0)}
      </button>
    );
  }

  // Expanded: Full metrics
  return (
    <div
      ref={overlayRef}
      className="fixed bottom-2 right-2 z-notification px-3 py-2 bg-black/90 border border-cyan-500/30 rounded text-xs font-mono max-w-xs backdrop-blur-sm"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-cyan-400 font-bold">Debug Info</div>
        <button
          onClick={() => setExpanded(false)}
          className="text-gray-500 hover:text-cyan-400 transition-colors"
          title="Close"
        >
          ×
        </button>
      </div>
      
      <div className="space-y-2 text-[10px]">
        {/* Viewport Info */}
        <div className="pb-2 border-b border-gray-700">
          <div className="text-cyan-400 mb-1 font-bold">Viewport:</div>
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
          </div>
        </div>
        
        {/* Layout Metrics */}
        <div>
          <div className="text-cyan-400 mb-1 font-bold">Layout:</div>
          <div className="space-y-1">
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
      </div>
    </div>
  );
}






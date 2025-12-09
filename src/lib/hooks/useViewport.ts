'use client';

import { useEffect } from 'react';
import { create } from 'zustand';
import { calculateLayout, type LayoutMetrics } from '@/lib/utils/layoutCalculator';

export interface ViewportSize {
  width: number;
  height: number;
  isSmall: boolean;
  isMedium: boolean;
  isLarge: boolean;
  breakpoint: 'small' | 'medium' | 'large';
  layout: LayoutMetrics;
}

/**
 * VIEWPORT STORE - GLOBAL VIEWPORT STATE
 * 
 * Centralized store for viewport dimensions.
 * Updated by ViewportInitializer component.
 */
const useViewportStore = create<ViewportSize>((set) => {
  // Initial state (SSR-safe defaults)
  const defaultWidth = typeof window !== 'undefined' ? window.innerWidth : 1920;
  const defaultHeight = typeof window !== 'undefined' ? window.innerHeight : 1080;
  const isSmall = defaultWidth < 700;
  const isMedium = defaultWidth >= 700 && defaultWidth < 900;
  const isLarge = defaultWidth >= 900;

  return {
    width: defaultWidth,
    height: defaultHeight,
    isSmall,
    isMedium,
    isLarge,
    breakpoint: isSmall ? 'small' : isMedium ? 'medium' : 'large',
    layout: calculateLayout(defaultWidth, defaultHeight),
  };
});

/**
 * VIEWPORT HOOK - RESPONSIVE DETECTION WITH LAYOUT CALCULATION
 * 
 * Detects screen size and calculates optimal layout metrics.
 * Updates automatically on window resize with debouncing.
 * 
 * This hook subscribes to the global viewport store, ensuring
 * all components have access to real-time viewport dimensions.
 */
export function useViewport(): ViewportSize {
  const viewport = useViewportStore();

  useEffect(() => {
    // 1. Define the handler function
    const updateSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isSmall = width < 700;
      const isMedium = width >= 700 && width < 900;
      const isLarge = width >= 900;

      useViewportStore.setState({
        width,
        height,
        isSmall,
        isMedium,
        isLarge,
        breakpoint: isSmall ? 'small' : isMedium ? 'medium' : 'large',
        layout: calculateLayout(width, height),
      });
    };

    // 2. Debounce the update (to prevent performance issues during fast resizing)
    let timeoutId: NodeJS.Timeout | null = null;
    const debouncedUpdate = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(updateSize, 150); // Wait 150ms after last resize event
    };

    // 3. Attach listeners
    if (typeof window !== 'undefined') {
      // Set initial size immediately
      updateSize();
      
      window.addEventListener('resize', debouncedUpdate);
      window.addEventListener('orientationchange', debouncedUpdate);
    }

    // 4. Cleanup on unmount
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', debouncedUpdate);
        window.removeEventListener('orientationchange', debouncedUpdate);
      }
    };
  }, []);

  return viewport;
}

/**
 * Get viewport state without subscribing (for one-time reads)
 */
export function getViewport(): ViewportSize {
  return useViewportStore.getState();
}






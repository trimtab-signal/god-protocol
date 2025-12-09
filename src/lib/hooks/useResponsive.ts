'use client';

import { useMemo } from 'react';
import { useViewport } from './useViewport';

/**
 * RESPONSIVE HOOK - Smart Layout Intelligence
 * 
 * Provides intelligent, pre-computed responsive values.
 * Use this instead of manual breakpoint checks.
 * 
 * "Make EVERY component smart."
 */
export function useResponsive() {
  const viewport = useViewport();
  
  return useMemo(() => {
    const bp = viewport.breakpoint;
    const isXS = bp === 'small' && viewport.width < 480;
    const isSM = bp === 'small' && viewport.width >= 480;
    const isMD = bp === 'medium';
    const isLG = bp === 'large' && viewport.width < 1280;
    const isXL = bp === 'large' && viewport.width >= 1280;
    
    // Category checks - MUST be defined before use
    const isMobile = isXS || isSM;
    const isTablet = isMD;
    const isDesktop = isLG || isXL;
    
    return {
      // Raw breakpoint
      breakpoint: bp,
      width: viewport.width,
      height: viewport.height,
      
      // Boolean checks
      isXS,
      isSM,
      isMD,
      isLG,
      isXL,
      
      // Category checks
      isMobile,
      isTablet,
      isDesktop,
      
      // SPACING - Responsive gap/padding classes
      spacing: {
        xs: isMobile ? 'gap-xs' : 'gap-sm',
        sm: isMobile ? 'gap-sm' : 'gap-md',
        md: isMobile ? 'gap-md' : 'gap-lg',
        lg: isMobile ? 'gap-lg' : 'gap-xl',
      },
      
      // PADDING - Responsive padding classes
      padding: {
        xs: isMobile ? 'p-xs' : 'p-sm',
        sm: isMobile ? 'p-sm' : 'p-md',
        md: isMobile ? 'p-md' : 'p-lg',
        lg: isMobile ? 'p-lg' : 'p-xl',
      },
      
      // TEXT - Responsive font size classes
      text: {
        xs: isMobile ? 'text-[10px]' : 'text-xs',
        sm: isMobile ? 'text-xs' : 'text-sm',
        base: isMobile ? 'text-sm' : 'text-base',
        lg: isMobile ? 'text-base' : 'text-lg',
        xl: isMobile ? 'text-lg' : 'text-xl',
        '2xl': isMobile ? 'text-xl' : 'text-2xl',
        '3xl': isMobile ? 'text-2xl' : 'text-3xl',
        '4xl': isMobile ? 'text-3xl' : 'text-4xl',
      },
      
      // GRID - Responsive grid column classes
      grid: {
        cols1: 'grid-cols-1',
        cols2: isMobile ? 'grid-cols-1' : 'grid-cols-2',
        cols3: isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3',
        cols4: isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-4',
      },
      
      // ICON - Responsive icon sizes
      icon: {
        sm: isMobile ? 'text-xl' : 'text-2xl',
        md: isMobile ? 'text-2xl' : 'text-3xl',
        lg: isMobile ? 'text-4xl' : 'text-5xl',
        xl: isMobile ? 'text-5xl' : 'text-7xl',
      },
      
      // Raw layout metrics
      layout: viewport.layout,
    };
  }, [viewport]);
}

/**
 * Get responsive values without subscribing (for one-time reads)
 */
export function getResponsive() {
  const viewport = {
    width: typeof window !== 'undefined' ? window.innerWidth : 1920,
    height: typeof window !== 'undefined' ? window.innerHeight : 1080,
    breakpoint: 'large' as const,
  };
  
  const isXS = viewport.width < 480;
  const isSM = viewport.width >= 480 && viewport.width < 700;
  const isMD = viewport.width >= 700 && viewport.width < 900;
  const isLG = viewport.width >= 900 && viewport.width < 1280;
  const isXL = viewport.width >= 1280;
  const isMobile = isXS || isSM;
  
  return {
    breakpoint: viewport.breakpoint,
    width: viewport.width,
    height: viewport.height,
    isXS,
    isSM,
    isMD,
    isLG,
    isXL,
    isMobile,
    isTablet: isMD,
    isDesktop: isLG || isXL,
  };
}





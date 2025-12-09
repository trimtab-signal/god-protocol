'use client';

import { ReactNode } from 'react';

/**
 * MODULE PAGE WRAPPER
 * 
 * Provides consistent layout for DELTA view modules.
 * High contrast, accessible design.
 * 
 * CRITICAL: No page-level scrolling. Everything fits on ONE screen.
 * Individual elements can scroll internally.
 */
interface ModulePageProps {
  children: ReactNode;
}

export function ModulePage({ children }: ModulePageProps) {
  return (
    <div className="h-screen bg-black text-cyan-400 flex flex-col overflow-hidden">
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-4 flex flex-col min-h-0">
        {children}
      </div>
    </div>
  );
}


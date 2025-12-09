'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useSceneStore } from '@/lib/store/sceneStore';

interface FractalPageProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

/**
 * FRACTAL PAGE
 *
 * Transparent, symmetric wrapper to let the 3D mesh remain visible.
 * - Fixed viewport (no document scroll)
 * - Glass header + footer accent line
 * - Content area scrolls internally
 */
export function FractalPage({ children, title, subtitle }: FractalPageProps) {
  const { controlMode } = useSceneStore();
  const isInterfaceMode = controlMode === 'INTERFACE';

  return (
    // 1. THE VESSEL: Fixed viewport, transparent background
    <div className="fixed inset-0 w-full h-[100dvh] flex flex-col overflow-hidden z-40 overscroll-none pointer-events-none">
      
      {/* 2. THE HEADER: Symmetric Title Bar */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="shrink-0 w-full p-2 border-b border-border-base bg-surface/30 backdrop-blur-sm z-20 text-center pointer-events-auto"
      >
        <h1 className="text-xl md:text-2xl font-black text-primary tracking-[0.2em] uppercase glow-text pl-12 md:pl-0">
          {title}
        </h1>
        <div className="flex items-center justify-center gap-2 mt-0.5 opacity-80">
          <div className="h-px w-6 bg-primary/50" />
          <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest">{subtitle}</p>
          <div className="h-px w-6 bg-primary/50" />
        </div>
      </motion.div>

      {/* 3. THE CONTENT (The Liquid) */}
      <main className={`flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden p-2 md:p-4 custom-scrollbar transition-opacity duration-300 ${
        isInterfaceMode ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-50'
      }`}>
        <div className="w-full h-full relative">
          {children}
        </div>
      </main>

      {/* 4. FOOTER: Symmetry Line */}
      <div className="shrink-0 h-1 w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
    </div>
  );
}

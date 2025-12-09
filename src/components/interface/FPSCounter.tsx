'use client';

import { useEffect, useState, useRef } from 'react';
import GOD_CONFIG from '@/god.config';
import { useDiagnosticStore } from '@/lib/store/diagnosticStore';

/**
 * FPS COUNTER - ACTIVE DIAGNOSTIC INTERFACE
 * 
 * Fixed position: top-right corner.
 * Compact on mobile, expanded on desktop.
 * Smart z-index to stay above canvas but below modals.
 */
export function FPSCounter() {
  const [fps, setFps] = useState(60);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const { toggleModal, updatePerformance } = useDiagnosticStore();

  useEffect(() => {
    if (!GOD_CONFIG.developer?.devMode) return;

    const updateFPS = () => {
      frameCount.current++;
      const currentTime = performance.now();
      const elapsed = currentTime - lastTime.current;

      if (elapsed >= 1000) {
        const newFps = Math.round((frameCount.current * 1000) / elapsed);
        setFps(newFps);
        updatePerformance({ fps: newFps });
        frameCount.current = 0;
        lastTime.current = currentTime;
      }

      requestAnimationFrame(updateFPS);
    };

    const rafId = requestAnimationFrame(updateFPS);
    return () => cancelAnimationFrame(rafId);
  }, [updatePerformance]);

  if (!GOD_CONFIG.developer?.devMode) return null;

  const colorClass = fps >= 50 ? 'text-green-400' : fps >= 30 ? 'text-yellow-400' : 'text-red-400';

  return (
    <button
      onClick={() => toggleModal(true)}
      className="
        fixed top-2 right-2 z-controls
        px-2 py-1
        bg-black/80 border border-cyan-500/30
        hover:border-cyan-400 hover:bg-cyan-900/20
        rounded
        text-xs font-mono
        select-none cursor-pointer
        transition-all active:scale-95
      "
      title="Open System Diagnostics"
    >
      <span className={colorClass}>{fps}</span>
    </button>
  );
}





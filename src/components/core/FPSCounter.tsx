'use client';

import { useEffect, useState, useRef } from 'react';
import GOD_CONFIG from '@/god.config';
import { useDiagnosticStore } from '@/lib/store/diagnosticStore';

/**
 * FPS COUNTER - ACTIVE DIAGNOSTIC INTERFACE
 * 
 * Fixed position: top-right corner on ALL screens.
 * Clickable button that opens The Geek Log modal.
 * Updates diagnostic store with real-time FPS data.
 */
export function FPSCounter() {
  const [fps, setFps] = useState(60);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const { toggleModal, updatePerformance } = useDiagnosticStore();

  useEffect(() => {
    // Only run in dev mode
    if (!GOD_CONFIG.developer?.devMode) return;

    const updateFPS = () => {
      frameCount.current++;
      const currentTime = performance.now();
      const elapsed = currentTime - lastTime.current;

      if (elapsed >= 1000) {
        const newFps = Math.round((frameCount.current * 1000) / elapsed);
        setFps(newFps);
        // Update diagnostic store
        updatePerformance({ fps: newFps });
        frameCount.current = 0;
        lastTime.current = currentTime;
      }

      requestAnimationFrame(updateFPS);
    };

    const rafId = requestAnimationFrame(updateFPS);
    return () => cancelAnimationFrame(rafId);
  }, [updatePerformance]);

  // Only render in dev mode
  if (!GOD_CONFIG.developer?.devMode) return null;

  const colorClass = fps >= 50 ? 'text-green-400' : fps >= 30 ? 'text-yellow-400' : 'text-red-400';

  return (
    <button
      onClick={() => toggleModal(true)}
      className="
        fixed top-3 right-3 z-notification
        px-2 py-1
        bg-black/80 border border-cyan-500/30
        hover:border-cyan-400 hover:bg-cyan-900/20
        rounded
        text-xs font-mono
        select-none
        cursor-pointer
        transition-all
        active:scale-95
      "
      title="Click to open System Diagnostic Readout"
    >
      <span className={colorClass}>
        {fps} FPS
      </span>
    </button>
  );
}

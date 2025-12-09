'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useHaptics } from '@/lib/hooks/useHaptics';

type TargetLevel = 1 | 2 | 3;

const LABELS: Record<TargetLevel, { title: string; subtitle: string; icon: string }> = {
  1: { title: 'Lobby', subtitle: 'Single Tetra', icon: '🏠' },
  2: { title: 'Cluster', subtitle: '4× View', icon: '🧊' },
  3: { title: 'Super Cluster', subtitle: '16× View', icon: '🌌' },
};

export function NavOverlay() {
  const { isInside, currentLevel, setFractalLevel } = useSceneStore();
  const { trigger } = useHaptics();
  const [open, setOpen] = useState(false);

  // Only show when inside 3D scene
  if (!isInside) return null;

  const options = useMemo(() => [1, 2, 3] as TargetLevel[], []);

  const handleSelect = (level: TargetLevel) => {
    trigger('light');
    setFractalLevel(level);
    setOpen(false);
  };

  // Keyboard shortcuts: Alt+1/2/3 to jump, Alt+ArrowLeft to step back one level
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === '1') handleSelect(1);
      if (e.key === '2') handleSelect(2);
      if (e.key === '3') handleSelect(3);
      if (e.key === 'ArrowLeft') {
        trigger('light');
        const prev = Math.max(1, currentLevel - 1) as TargetLevel;
        setFractalLevel(prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLevel]);

  const activeLabel = LABELS[currentLevel as TargetLevel] ?? LABELS[1];

  return (
    <div className="fixed bottom-6 right-4 z-[55] pointer-events-none">
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="pointer-events-auto px-3 py-2 rounded-full bg-surface/80 backdrop-blur-xl border border-border-base shadow-lg text-xs font-bold text-text-main flex items-center gap-2"
        aria-label="Navigation menu"
      >
        <span className="text-sm">{activeLabel.icon}</span>
        <span className="uppercase tracking-[0.2em] text-[11px]">{activeLabel.title}</span>
        <span className="text-[10px] text-text-dim">{activeLabel.subtitle}</span>
        <span className="text-[10px] text-text-dim">Alt+1/2/3</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="mt-2 pointer-events-auto bg-surface/90 backdrop-blur-xl border border-border-base rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="flex flex-col divide-y divide-border-base">
              {options.map((level) => {
                const meta = LABELS[level];
                const isActive = level === currentLevel;
                return (
                  <button
                    key={level}
                    onClick={() => handleSelect(level)}
                    className={`flex items-center gap-3 px-4 py-3 text-left transition ${
                      isActive
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'hover:bg-surface-dim text-text-main'
                    }`}
                  >
                    <span className="text-lg">{meta.icon}</span>
                    <div className="flex flex-col leading-tight">
                      <span className="text-sm font-bold">{meta.title}</span>
                      <span className="text-[11px] text-text-dim">{meta.subtitle}</span>
                    </div>
                    {isActive && (
                      <span className="ml-auto text-[10px] text-primary uppercase tracking-[0.2em]">
                        Current
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}



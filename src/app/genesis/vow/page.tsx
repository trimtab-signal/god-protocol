'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useUserStore } from '@/lib/store/userStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useHaptics } from '@/lib/hooks/useHaptics';

export default function VowPage() {
  const router = useRouter();
  const { userName, setUserName, completeOnboarding, userClass, hasSelectedClass, reset: resetUser } = useUserStore();
  const { trigger } = useHaptics();
  const {
    setViewMode,
    setOrbVisible,
    setOrbActivated,
    setOrbHovered,
    resetPressure,
  } = useSceneStore();

  const [localName, setLocalName] = useState(userName || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Force starfield-only, no mesh/tetra on load
  useEffect(() => {
    setViewMode(null);
    setOrbVisible(false);
    setOrbActivated(false);
    setOrbHovered(false);
    resetPressure();
  }, [setViewMode, setOrbVisible, setOrbActivated, setOrbHovered, resetPressure]);

  const missionBlurb = useMemo(() => {
    const blurbs: Record<string, string> = {
      OPERATOR:
        'You keep the mesh alive. Simple, local, and steady. Guard the K₄ cap, reject the cloud, and keep every signal close.',
      ARTIFICER:
        'You energize and heal the system. Tinker, measure, and refine. Watch convergence, test offline/online merges, keep latency low.',
      ARCHITECT:
        'You shape the mesh with discipline. Enforce K₄, ban the cloud, and ensure every schema converges. You are the system thinker.',
    };
    return blurbs[userClass || 'OPERATOR'] || '';
  }, [userClass]);

  const handleReset = () => {
    resetUser();
    setOrbVisible(true);
    setViewMode(null);
    setOrbActivated?.(false);
    setOrbHovered?.(false);
    resetPressure?.();
    router.replace('/');
  };

  const handleConfirm = () => {
    if (!localName.trim()) return;

    setIsSubmitting(true);
    trigger('heavy');

    // Commit identity
    setUserName(localName.trim());
    completeOnboarding(); // sets hasOnboarded = true
    // Keep starfield for formation; show tetra later (after formation)
    setViewMode(null);
    setOrbVisible(false);

    // Enter the system immediately
    router.replace('/genesis/formation');
  };

  return (
    <div className="relative z-50 flex flex-col items-center justify-center min-h-screen w-full text-cyan-50 pointer-events-none">
      <div className="fixed top-4 left-4 z-[10001] pointer-events-auto">
        <button
          onClick={handleReset}
          className="
            px-4 py-2 
            rounded-full 
            border border-cyan-400/70 
            bg-cyan-500/20 
            text-cyan-50 
            font-mono text-[10px] tracking-widest 
            transition-all 
            hover:bg-cyan-500/30 hover:border-cyan-200 
            hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]
            hover:scale-[1.01]
          "
        >
          RESET / LANDING
        </button>
      </div>
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 pointer-events-auto"
      >
        <h1 className="text-4xl md:text-5xl font-black tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-b from-cyan-100 to-cyan-900">
          THE VOW
        </h1>
        <p className="text-xs font-mono text-cyan-500/60 tracking-[0.3em] mt-4 uppercase">
          Finalize your identity, {userClass || 'Seeker'}
        </p>
        {missionBlurb && (
          <p className="mt-4 text-sm md:text-base text-cyan-200/80 max-w-2xl mx-auto leading-relaxed">
            {missionBlurb}
          </p>
        )}
      </motion.div>

      {/* INPUT CARD */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-md p-1 rounded-2xl bg-gradient-to-b from-cyan-500/20 to-transparent backdrop-blur-md border border-cyan-500/30 pointer-events-auto"
      >
        <div className="bg-black/80 rounded-xl p-8 flex flex-col gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest">
              Operator Designation
            </label>
            <input
              type="text"
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              placeholder="ENTER NAME..."
              className="w-full bg-black/50 border border-cyan-900/50 focus:border-cyan-400 rounded-lg p-4 text-center font-mono text-xl text-cyan-100 placeholder-cyan-900/50 outline-none transition-all"
              autoFocus
            />
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!localName.trim() || isSubmitting}
            className="
              w-full
              px-6 py-4 
              rounded-full 
              border border-cyan-400/70 
              bg-cyan-500/20 
              text-cyan-50 
              font-bold tracking-widest 
              transition-all 
              hover:bg-cyan-500/30 hover:border-cyan-200 
              hover:shadow-[0_0_25px_rgba(6,182,212,0.35)]
              hover:scale-[1.02]
              disabled:opacity-40 disabled:pointer-events-none
            "
          >
            {isSubmitting ? 'INITIALIZING...' : 'ACCEPT PROTOCOL'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}


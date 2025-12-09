'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useUserStore, UserClass } from '@/lib/store/userStore';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useEffect } from 'react';

const CLASSES: { id: UserClass; label: string; icon: string; desc: string }[] = [
  { 
    id: 'OPERATOR', 
    label: 'OPERATOR', 
    icon: '⌖', 
    desc: 'The Navigator. You maintain the signal and guide the flow.' 
  },
  { 
    id: 'ARCHITECT', 
    label: 'ARCHITECT', 
    icon: '∆', 
    desc: 'The Builder. You structure the mesh and define the geometry.' 
  },
  { 
    id: 'ARTIFICER', 
    label: 'ARTIFICER', 
    icon: '⚡', 
    desc: 'The Engineer. You empower the nodes and manage the energy.' 
  }
];

export default function AttunementPage() {
  const router = useRouter();
  const { setUserClass, selectClass } = useUserStore();
  const { trigger } = useHaptics();
  const {
    setOrbVisible,
    setViewMode,
    setOrbActivated,
    setOrbHovered,
    resetPressure,
    exitMesh,
  } = useSceneStore();
  const { reset: resetUser } = useUserStore();
  const [selected, setSelected] = useState<UserClass | null>(null);

  // Force starfield-only, no mesh/tetra on load
  useEffect(() => {
    setViewMode(null);
    setOrbVisible(false);
    setOrbActivated(false);
    setOrbHovered(false);
    resetPressure();
    exitMesh();
  }, [setViewMode, setOrbVisible, setOrbActivated, setOrbHovered, resetPressure, exitMesh]);

  const handleSelect = (cls: UserClass) => {
    trigger('light');
    setSelected(cls);
  };

  const handleConfirm = () => {
    if (!selected) return;
    trigger('heavy');
    
    // 1. Save to Store
    setUserClass(selected);
    selectClass(); // Mark this step complete
    // 2. Move to Next Step (Vow / Identity)
    router.push('/genesis/vow');
  };

  const handleReset = () => {
    resetUser();
    setOrbVisible(true);
    setViewMode(null);
    setOrbActivated(false);
    setOrbHovered(false);
    resetPressure();
    exitMesh();
    router.replace('/');
  };

  return (
    <div className="relative z-50 flex flex-col items-center justify-center min-h-screen w-full">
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
        <h1 className="text-4xl md:text-6xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-cyan-100 to-cyan-900/50 mb-2">
          ATTUNEMENT
        </h1>
        <p className="text-xs md:text-sm font-mono text-cyan-500/60 tracking-[0.5em] uppercase">
          Select your function
        </p>
        <p className="mt-3 text-[11px] md:text-sm font-mono text-cyan-200/70 tracking-wide max-w-3xl mx-auto leading-relaxed">
          Choose the path that fits your age, skill, and depth of curiosity. Operator is the most approachable (all ages/skill).
          Artificer suits tinkerers and intermediate builders. Architect is the advanced track for system thinkers and strategists.
        </p>
      </motion.div>

      {/* CLASS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-6 pointer-events-auto">
        {CLASSES.map((item, i) => (
          <motion.button
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + (i * 0.1) }}
            onClick={() => handleSelect(item.id)}
            className={`
              relative group flex flex-col items-center p-8 rounded-xl border backdrop-blur-md transition-all duration-300
              ${selected === item.id 
                ? 'bg-cyan-900/40 border-cyan-400 shadow-[0_0_30px_-5px_rgba(6,182,212,0.3)] scale-105' 
                : 'bg-black/40 border-white/10 hover:border-white/30 hover:bg-black/60'}
            `}
          >
            <div className={`text-6xl mb-6 transition-colors ${selected === item.id ? 'text-cyan-400' : 'text-gray-600 group-hover:text-gray-400'}`}>
              {item.icon}
            </div>
            <h3 className={`text-xl font-bold tracking-widest mb-2 ${selected === item.id ? 'text-white' : 'text-gray-400'}`}>
              {item.label}
            </h3>
            <p className="text-xs text-center font-mono text-gray-500 leading-relaxed">
              {item.desc}
            </p>
          </motion.button>
        ))}
      </div>

      {/* CONFIRM BUTTON */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: selected ? 1 : 0, y: selected ? 0 : 20 }}
        className="mt-16 pointer-events-auto"
      >
        <button
          onClick={handleConfirm}
          disabled={!selected}
          type="button"
          className="
            px-12 py-4 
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
          CONFIRM RESONANCE
        </button>
      </motion.div>

    </div>
  );
}
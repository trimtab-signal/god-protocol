'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { SpatialTetrahedron } from '@/components/canvas/SpatialTetrahedron';
import { Starfield } from '@/components/canvas/Starfield';

type TutorialStep = {
  title: string;
  body: string;
  cta?: string;
  target?: string;
};

const STEPS: TutorialStep[] = [
  {
    title: 'Welcome to the Lobby',
    body: 'I am B.O.B., your onboard AI. This is your personal node. Everything you see lives locally—no cloud, no hub.',
  },
  {
    title: 'K₄ Topology',
    body: 'We fly K₄ only: 1 you + 3 peers max. No hubs, no clouds, ever.',
  },
  {
    title: 'Local-Only Signaling',
    body: 'Signaling must stay on LAN/localhost. I will reject any external endpoint by design.',
  },
  {
    title: 'Convergent Data (CRDT)',
    body: 'Edits converge across peers, even if you go offline and return. No conflicts, no loss. I monitor convergence.',
  },
  {
    title: 'Navigation & Customization',
    body: 'Click vertices to open modules; use the center orb to customize. Unlock nodes with the Hz you earn. I can remind you what’s what.',
  },
  {
    title: 'Unlocking & Hz',
    body: 'Spend earned Hz to unlock modules. Keep Hz flowing by completing missions and maintaining uptime. I’ll nudge you if Hz is low.',
  },
  {
    title: 'Mission Control',
    body: 'Mission Control shows live topology, signaling, and sync health. Use it to verify K₄, local-only signaling, and convergence.',
    cta: 'Open Mission Control',
    target: '/dashboard',
  },
  {
    title: 'Quick Tips',
    body: 'Use the gear (Dev Menu) for jumps/resets in dev; reset tutorial anytime; keep signaling local and peers ≤ 4. I’m here if you need a recap.',
  },
];

export default function VoidPage() {
  const router = useRouter();
  const { trigger } = useHaptics();
  const [stepIndex, setStepIndex] = useState(0);

  const goNext = () => {
    trigger('light');
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((s) => s + 1);
    } else {
      trigger('success');
      router.push('/dashboard');
    }
  };

  const skipAll = () => {
    trigger('light');
    router.push('/home');
  };

  const current = STEPS[stepIndex];

  return (
    <div className="relative w-full h-screen bg-black z-[200] overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 12], fov: 50 }}>
          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} intensity={1.2} />
          <Starfield />
          <Suspense fallback={null}>
            <group scale={[1.6, 1.6, 1.6]} position={[0, -0.2, 0]}>
              <SpatialTetrahedron />
            </group>
          </Suspense>
        </Canvas>
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 flex flex-col justify-end items-center pb-12 px-4 pointer-events-none">
        <div className="w-full max-w-3xl pointer-events-auto">
          <div className="flex justify-between items-center mb-3">
            <div className="text-[11px] font-mono text-cyan-300/80 tracking-[0.3em] uppercase">
              B.O.B. • Lobby Tour
            </div>
            <div className="flex items-center gap-2 text-xs text-cyan-200/70">
              <span>{stepIndex + 1} / {STEPS.length}</span>
              <div className="flex gap-1">
                {STEPS.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-6 rounded-full ${i <= stepIndex ? 'bg-cyan-400' : 'bg-cyan-900/60'}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={stepIndex}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="bg-black/70 border border-cyan-500/30 backdrop-blur-xl rounded-2xl p-6 shadow-[0_0_40px_-10px_rgba(6,182,212,0.4)]"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">🤖</span>
                <div className="flex-1">
                  <p className="text-cyan-100 font-bold text-sm tracking-wide mb-1">B.O.B. says:</p>
                  <p className="text-cyan-100 font-bold text-sm tracking-wide mb-2">{current.title}</p>
                  <p className="text-cyan-200/80 text-sm leading-relaxed">{current.body}</p>
                </div>
              </div>

              <div className="flex justify-between items-center mt-6">
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push('/home')}
                    className="text-[11px] uppercase tracking-[0.2em] px-4 py-2 border border-cyan-500/40 text-cyan-200 rounded-full hover:bg-cyan-500/10 transition"
                  >
                    Skip to Lobby
                  </button>
                  <button
                    onClick={skipAll}
                    className="text-[11px] uppercase tracking-[0.2em] px-4 py-2 border border-cyan-500/40 text-cyan-200 rounded-full hover:bg-cyan-500/10 transition"
                  >
                    Skip Tutorial
                  </button>
                </div>
                <div className="flex gap-2">
                  {stepIndex > 0 && (
                    <button
                      onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
                      className="text-[11px] uppercase tracking-[0.2em] px-4 py-2 border border-cyan-500/40 text-cyan-200 rounded-full hover:bg-cyan-500/10 transition"
                    >
                      Back
                    </button>
                  )}
                  <button
                    onClick={
                      current.target
                        ? () => router.push(current.target!)
                        : goNext
                    }
                    className="text-[11px] uppercase tracking-[0.2em] px-4 py-2 border border-cyan-300 bg-cyan-400/20 text-cyan-50 rounded-full hover:bg-cyan-300/30 transition"
                  >
                    {current.cta || 'Next'}
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}


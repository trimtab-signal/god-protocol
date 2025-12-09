'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useOnboardingStore } from '@/lib/store/onboardingStore';

/**
 * IGNITION - STABILIZATION TRANSITION
 * 
 * Shows the success animation when tetrahedron is formed.
 * Uses the global Canvas (no separate Canvas to avoid WebGL conflicts).
 */
export function Ignition() {
  const [phase, setPhase] = useState<'zooming' | 'snapping' | 'breathing' | 'complete'>('zooming');
  const [showMessage, setShowMessage] = useState(false);
  const { walletAddress, peers } = useOnboardingStore();

  useEffect(() => {
    // Phase 1: Initial delay (500ms)
    const timer1 = setTimeout(() => {
      setPhase('snapping');
    }, 500);

    // Phase 2: Show message (1000ms)
    const timer2 = setTimeout(() => {
      setPhase('breathing');
      setShowMessage(true);
      playStabilizationSound();
    }, 1000);

    // Phase 3: Complete - mark onboarding done
    const timer3 = setTimeout(() => {
      setPhase('complete');
      // Mark onboarding as complete
      localStorage.setItem('onboarding_complete', 'true');
    }, 2500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [walletAddress, peers]);

  return (
    <div className="h-screen bg-black/80 relative overflow-hidden flex items-center justify-center">
      {/* Text Overlay */}
      <motion.div
        className="text-center space-y-4 z-page px-4"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: showMessage ? 1 : 0, scale: showMessage ? 1 : 0.8 }}
        transition={{ duration: 0.5 }}
      >
        <motion.h1
          className="text-4xl font-bold text-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.8)]"
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          ⚡ SYSTEM STABLE ⚡
        </motion.h1>
        <motion.p
          className="text-xl text-cyan-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          WELCOME TO THE MESH
        </motion.p>
        <motion.p
          className="text-sm text-gray-400 mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'complete' ? 1 : 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          Redirecting to Dashboard...
        </motion.p>
      </motion.div>

      {/* Particle effect */}
      {phase === 'snapping' && <ParticleExplosion />}
    </div>
  );
}

/**
 * PARTICLE EXPLOSION - VISUAL FEEDBACK
 */
function ParticleExplosion() {
  return (
    <div className="absolute inset-0 pointer-events-none z-module flex items-center justify-center">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"
          initial={{ scale: 0, opacity: 1, x: 0, y: 0 }}
          animate={{
            scale: [0, 1.5, 0],
            opacity: [1, 1, 0],
            x: (Math.random() - 0.5) * 300,
            y: (Math.random() - 0.5) * 300,
          }}
          transition={{
            duration: 1,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
}

/**
 * Play stabilization sound (deep bass thrum)
 */
function playStabilizationSound() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Create a deep bass tone
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(80, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 0.8);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.8);
  } catch (e) {
    // Silent fail if audio not available
  }
}
